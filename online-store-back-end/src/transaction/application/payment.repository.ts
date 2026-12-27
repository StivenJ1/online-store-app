import type { Transaction } from '../domain/transaction';

export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');

export interface PaymentRepository {
    claim(id: string): Promise<boolean>;
    saveGatewayId(id: string, gatewayTransactionId: string): Promise<void>;
    finalize(id: string, status: Transaction['status']): Promise<void>;
}