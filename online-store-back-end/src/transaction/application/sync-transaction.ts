import { failValue, okValue, Result } from '../../shared/result';
import type { Transaction, TransactionError } from '../domain/transaction';
import type { PaymentGateway } from './payment-gateway';
import type { PaymentRepository } from './payment.repository';
import type { TransactionRepository } from './transaction.repository';

export class SyncTransaction {
    constructor(
        private readonly transactions: TransactionRepository,
        private readonly payments: PaymentRepository,
        private readonly gateway: PaymentGateway,
    ) { }

    async execute(id: string): Promise<Result<Transaction, TransactionError>> {
        try {
            let transaction = await this.transactions.findById(id);
            if (transaction?.status === 'PENDING' && transaction.gatewayTransactionId) {
                const payment = await this.gateway.getPayment(transaction.gatewayTransactionId);
                if (payment.status !== 'PENDING') {
                    await this.payments.finalize(id, payment.status);
                    transaction = await this.transactions.findById(id);
                }
            }
            return transaction ? okValue(transaction) : failValue('TRANSACTION_NOT_FOUND');
        } catch {
            return failValue('TRANSACTIONS_UNAVAILABLE');
        }
    }
}