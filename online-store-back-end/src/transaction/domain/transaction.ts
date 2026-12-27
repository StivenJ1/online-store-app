export interface NewTransaction {
    idempotencyKey: string;
    productId: string;
    customerId: string;
    quantity: number;
    delivery: { address: string; city: string; region: string; notes?: string };
}

export interface Fees {
    baseFeeInCents: number;
    deliveryFeeInCents: number;
}

export interface Amounts extends Fees {
    productAmountInCents: number;
    totalInCents: number;
}

export interface Transaction extends Amounts {
    id: string;
    reference: string;
    idempotencyKey: string;
    productId: string;
    customerId: string;
    quantity: number;
    gatewayTransactionId?: string | null;
    status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR';
}

export type TransactionError =
    | 'PRODUCT_NOT_FOUND'
    | 'CUSTOMER_NOT_FOUND'
    | 'TRANSACTION_NOT_FOUND'
    | 'OUT_OF_STOCK'
    | 'IDEMPOTENCY_CONFLICT'
    | 'TRANSACTIONS_UNAVAILABLE';

export const calculateAmounts = (
    priceInCents: number,
    quantity: number,
    fees: Fees,
): Amounts => {
    const productAmountInCents = priceInCents * quantity;
    return {
        ...fees,
        productAmountInCents,
        totalInCents:
            productAmountInCents + fees.baseFeeInCents + fees.deliveryFeeInCents,
    };
};