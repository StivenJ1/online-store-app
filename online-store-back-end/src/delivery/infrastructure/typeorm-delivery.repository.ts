import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { DeliveryRepository } from '../application/delivery.repository';
import type { Delivery } from '../domain/delivery';
import { DeliveryOrmEntity } from '../../transaction/infrastructure/delivery.orm-entity';

@Injectable()
export class TypeOrmDeliveryRepository implements DeliveryRepository {
    constructor(
        @InjectRepository(DeliveryOrmEntity)
        private readonly repository: Repository<DeliveryOrmEntity>,
    ) { }

    findByTransactionId(transactionId: string) {
        return this.repository.findOne({
            where: { transactionId },
            select: { id: true, transactionId: true, city: true, region: true, status: true },
        }) as Promise<Delivery | null>;
    }
}