import { failValue, okValue, Result } from '../../shared/result';
import type { Delivery, DeliveryError } from '../domain/delivery';
import type { DeliveryRepository } from './delivery.repository';

export class GetDelivery {
    constructor(private readonly repository: DeliveryRepository) { }

    async execute(transactionId: string): Promise<Result<Delivery, DeliveryError>> {
        try {
            const delivery = await this.repository.findByTransactionId(transactionId);
            return delivery ? okValue(delivery) : failValue('DELIVERY_NOT_FOUND');
        } catch {
            return failValue('DELIVERIES_UNAVAILABLE');
        }
    }
}