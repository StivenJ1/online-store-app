import type { CustomerRepository } from '../../customers/application/customer.repository';
import { failValue, okValue, Result } from '../../shared/result';
import type { Transaction } from '../domain/transaction';
import { CardPayment, PaymentGateway, PaymentRejectedError } from './payment-gateway';
import type { PaymentRepository } from './payment.repository';
import type { TransactionRepository } from './transaction.repository';

export type CardData = Pick<
    CardPayment,
    'cardToken' | 'installments' | 'acceptanceToken' | 'personalDataToken'
>;

export type PayError =
    | 'TRANSACTION_NOT_FOUND'
    | 'ALREADY_PROCESSED'
    | 'PAYMENT_REJECTED'
    | 'PAYMENT_UNAVAILABLE';

export class PayTransaction {
    constructor(
        private readonly transactions: TransactionRepository,
        private readonly payments: PaymentRepository,
        private readonly gateway: PaymentGateway,
        private readonly customers: CustomerRepository,
    ) { }

    async execute(id: string, card: CardData): Promise<Result<Transaction, PayError>> {
        try {
            const transaction = await this.transactions.findById(id);
            if (!transaction) return failValue('TRANSACTION_NOT_FOUND');

            const customer = await this.customers.findById(transaction.customerId);
            if (!customer) throw new Error('Customer missing');

            // Nunca cobrar dos veces: solo una petición puede tomar el pago.
            if (!(await this.payments.claim(id))) return failValue('ALREADY_PROCESSED');

            return await this.charge(transaction, customer.email, card);
        } catch {
            return failValue('PAYMENT_UNAVAILABLE');
        }
    }

    private async charge(
        transaction: Transaction,
        customerEmail: string,
        card: CardData,
    ): Promise<Result<Transaction, PayError>> {
        const { id, reference, totalInCents } = transaction;
        try {
            const payment = await this.gateway.createCardPayment({
                ...card, reference, customerEmail, amountInCents: totalInCents,
            });
            await this.payments.saveGatewayId(id, payment.id);
            if (payment.status !== 'PENDING') {
                await this.payments.finalize(id, payment.status);
            }
        } catch (error) {
            if (!(error instanceof PaymentRejectedError)) throw error;
            await this.payments.finalize(id, 'ERROR');
            return failValue('PAYMENT_REJECTED');
        }
        const updated = await this.transactions.findById(id);
        return updated ? okValue(updated) : failValue('TRANSACTION_NOT_FOUND');
    }
}