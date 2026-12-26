import type { Amounts, NewTransaction, Transaction } from '../domain/transaction';

export const TRANSACTION_REPOSITORY = Symbol('TRANSACTION_REPOSITORY');

export interface TransactionRepository {
    findById(id: string): Promise<Transaction | null>;
    findByIdempotencyKey(key: string): Promise<Transaction | null>;
    createPending(data: NewTransaction & Amounts): Promise<Transaction | null>;
}