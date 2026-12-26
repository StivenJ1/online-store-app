import type { CustomerRepository } from '../../customers/application/customer.repository';
import type { ProductRepository } from '../../products/application/product.repository';
import { andThenAsync, failValue, okValue, Result } from '../../shared/result';
import {
    calculateAmounts, Fees, NewTransaction, Transaction, TransactionError,
} from '../domain/transaction';
import type { TransactionRepository } from './transaction.repository';

type Outcome = Result<Transaction, TransactionError>;

export class CreateTransaction {
    constructor(
        private readonly transactions: TransactionRepository,
        private readonly products: ProductRepository,
        private readonly customers: CustomerRepository,
        private readonly fees: Fees,
    ) { }

    async execute(data: NewTransaction): Promise<Outcome> {
        try {
            const existing = await this.transactions.findByIdempotencyKey(data.idempotencyKey);
            if (existing) return this.replay(existing, data);

            const product = await this.findProduct(data.productId);
            const customer = await andThenAsync(product, async (found) =>
                (await this.customers.findById(data.customerId))
                    ? okValue(found)
                    : failValue('CUSTOMER_NOT_FOUND' as const),
            );
            return await andThenAsync(customer, (found) =>
                this.reserve(data, found.priceInCents),
            );
        } catch {
            return this.recover(data, 'TRANSACTIONS_UNAVAILABLE');
        }
    }

    private async findProduct(id: string) {
        const product = await this.products.findById(id);
        return product ? okValue(product) : failValue('PRODUCT_NOT_FOUND' as const);
    }

    private async reserve(data: NewTransaction, price: number): Promise<Outcome> {
        const amounts = calculateAmounts(price, data.quantity, this.fees);
        const created = await this.transactions.createPending({ ...data, ...amounts });
        return created ? okValue(created) : this.recover(data, 'OUT_OF_STOCK');
    }

    private replay(existing: Transaction, data: NewTransaction): Outcome {
        const same =
            existing.productId === data.productId &&
            existing.customerId === data.customerId &&
            existing.quantity === data.quantity;
        return same ? okValue(existing) : failValue('IDEMPOTENCY_CONFLICT');
    }

    private async recover(
        data: NewTransaction,
        fallback: TransactionError,
    ): Promise<Outcome> {
        try {
            const existing = await this.transactions.findByIdempotencyKey(data.idempotencyKey);
            if (existing) return this.replay(existing, data);
        } catch {
            return failValue('TRANSACTIONS_UNAVAILABLE');
        }
        return failValue(fallback);
    }
}