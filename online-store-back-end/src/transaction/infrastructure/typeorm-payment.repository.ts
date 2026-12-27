import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { ProductOrmEntity } from '../../products/infrastructure/product.orm-entity';
import type { PaymentRepository } from '../application/payment.repository';
import type { Transaction } from '../domain/transaction';
import { DeliveryOrmEntity } from './delivery.orm-entity';
import { TransactionOrmEntity } from './transaction.orm-entity';

@Injectable()
export class TypeOrmPaymentRepository implements PaymentRepository {
    constructor(
        @InjectRepository(TransactionOrmEntity)
        private readonly repository: Repository<TransactionOrmEntity>,
    ) { }

    async claim(id: string) {
        const result = await this.repository.update(
            { id, status: 'PENDING', paymentStartedAt: IsNull() },
            { paymentStartedAt: new Date() },
        );
        return result.affected === 1;
    }

    async saveGatewayId(id: string, gatewayTransactionId: string) {
        await this.repository.update({ id }, { gatewayTransactionId });
    }

    async finalize(id: string, status: Transaction['status']) {
        await this.repository.manager.transaction(async (manager) => {
            // Solo cambia una PENDING, así el stock se devuelve una sola vez.
            const changed = await manager.update(
                TransactionOrmEntity, { id, status: 'PENDING' }, { status },
            );
            if (!changed.affected) return;

            const approved = status === 'APPROVED';
            await manager.update(
                DeliveryOrmEntity,
                { transactionId: id },
                { status: approved ? 'ASSIGNED' : 'CANCELLED' },
            );
            if (approved) return;

            const { productId, quantity } = await manager.findOneByOrFail(
                TransactionOrmEntity, { id },
            );
            await manager.increment(ProductOrmEntity, { id: productId }, 'stock', quantity);
        });
    }
}