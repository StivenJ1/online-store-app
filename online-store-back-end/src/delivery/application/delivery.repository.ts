import type { Delivery } from '../domain/delivery';

export const DELIVERY_REPOSITORY = Symbol('DELIVERY_REPOSITORY');

export interface DeliveryRepository {
    findByTransactionId(transactionId: string): Promise<Delivery | null>;
}