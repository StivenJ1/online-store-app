import type { AppStore, RootState } from '../../app/store';
import { apiGet, apiPost } from '../../shared/api';
import { paymentFailed, paymentFinished, paymentStarted, transactionCreated, type CheckoutState, type PaymentStatus } from './checkoutSlice';

interface Transaction {
    id: string;
    status: PaymentStatus;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function createTransaction(checkout: CheckoutState) {
    const { details, productId, idempotencyKey } = checkout;
    const customer = await apiPost<{ id: string }>('/v1/customers', details!.customer);
    const transaction = await apiPost<Transaction>('/v1/transactions', {
        idempotencyKey,
        productId,
        customerId: customer.id,
        quantity: 1,
        delivery: details!.delivery,
    });
    return transaction.id;
}

export async function waitForResult(id: string, attempts = 10, delay = 2000) {
    for (let attempt = 0; attempt < attempts; attempt++) {
        try {
            const { status } = await apiGet<Transaction>(`/v1/transactions/${id}/status`);
            if (status !== 'PENDING') return status;
        } catch {
        }
        await wait(delay);
    }
    return 'PENDING' as const;
}

export const payOrder =
    (delay = 2000) =>
        async (dispatch: AppStore['dispatch'], getState: () => RootState) => {
            const { checkout } = getState();
            if (checkout.processing || !checkout.details) return;
            dispatch(paymentStarted());

            let id = checkout.transactionId;
            try {
                id ??= await createTransaction(checkout);
            } catch (error) {
                const soldOut = error instanceof Error && error.message === 'OUT_OF_STOCK';
                dispatch(paymentFailed(soldOut ? 'El producto se agotó.' : 'No pudimos crear la compra.'));
                return;
            }
            dispatch(transactionCreated(id));

            const { card, acceptance } = checkout.details;
            try {
                await apiPost(`/v1/transactions/${id}/pay`, {
                    cardToken: card.token,
                    installments: card.installments,
                    ...acceptance,
                });
            } catch {
            }
            dispatch(paymentFinished(await waitForResult(id, 10, delay)));
        };