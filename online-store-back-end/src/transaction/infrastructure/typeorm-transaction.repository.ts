import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { ProductOrmEntity } from '../../products/infrastructure/product.orm-entity';
import type { TransactionRepository } from '../application/transaction.repository';
import type { Amounts, NewTransaction } from '../domain/transaction';
import { DeliveryOrmEntity } from './delivery.orm-entity';
import { TransactionOrmEntity } from './transaction.orm-entity';

@Injectable()
export class TypeOrmTransactionRepository implements TransactionRepository {
    constructor(
        @InjectRepository(TransactionOrmEntity)
        private readonly repository: Repository<TransactionOrmEntity>,
    ) { }

    findById(id: string) {
        return this.repository.findOneBy({ id });
    }

    findByIdempotencyKey(idempotencyKey: string) {
        return this.repository.findOneBy({ idempotencyKey });
    }

    createPending({ delivery, ...data }: NewTransaction & Amounts) {
        // Todo lo de adentro ocurre en una sola transacción de base de datos.
        return this.repository.manager.transaction(async (manager) => {
            const reserved = await manager.decrement(
                ProductOrmEntity,
                { id: data.productId, stock: MoreThanOrEqual(data.quantity) },
                'stock',
                data.quantity,
            );
            if (!reserved.affected) return null;

            const transaction = await manager.save(TransactionOrmEntity, {
                ...data,
                reference: `ORD-${randomUUID()}`,
                status: 'PENDING' as const,
            });
            await manager.save(DeliveryOrmEntity, {
                ...delivery,
                transactionId: transaction.id,
            });
            return transaction;
        });
    }
}