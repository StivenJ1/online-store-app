import { failValue, okValue, Result } from '../../shared/result';
import type { Transaction, TransactionError } from '../domain/transaction';
import type { TransactionRepository } from './transaction.repository';

export class GetTransaction {
    constructor(private readonly transactions: TransactionRepository) { }

    async execute(id: string): Promise<Result<Transaction, TransactionError>> {
        try {
            const transaction = await this.transactions.findById(id);
            return transaction ? okValue(transaction) : failValue('TRANSACTION_NOT_FOUND');
        } catch {
            return failValue('TRANSACTIONS_UNAVAILABLE');
        }
    }
}