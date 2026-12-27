import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DELIVERY_REPOSITORY, type DeliveryRepository } from './application/delivery.repository';
import { GetDelivery } from './application/get-delivery';
import { DeliveriesController } from './infrastructure/deliveries.controller';
import { TypeOrmDeliveryRepository } from './infrastructure/typeorm-delivery.repository';
import { DeliveryOrmEntity } from '../transaction/infrastructure/delivery.orm-entity';

@Module({
    imports: [TypeOrmModule.forFeature([DeliveryOrmEntity])],
    controllers: [DeliveriesController],
    providers: [
        { provide: DELIVERY_REPOSITORY, useClass: TypeOrmDeliveryRepository },
        {
            provide: GetDelivery,
            inject: [DELIVERY_REPOSITORY],
            useFactory: (repository: DeliveryRepository) => new GetDelivery(repository),
        },
    ],
})
export class DeliveriesModule { }