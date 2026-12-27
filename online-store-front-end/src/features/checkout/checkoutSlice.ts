import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CheckoutDetails {
    customer: { fullName: string; email: string; phone: string };
    delivery: { address: string; city: string; region: string };
    card: { token: string; brand: string; lastFour: string; installments: number };
    acceptance: { acceptanceToken: string; personalDataToken: string };
}

export type PaymentStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR';

export type Draft = Partial<CheckoutDetails['customer'] & CheckoutDetails['delivery']>;

export interface CheckoutState {
    step: 'product' | 'payment-info' | 'summary' | 'result';
    productId: string | null;
    details: CheckoutDetails | null;
    draft: Draft;
    idempotencyKey: string | null;
    transactionId: string | null;
    result: PaymentStatus | null;
    processing: boolean;
    error: string | null;
}

export const initialState: CheckoutState = {
    step: 'product',
    productId: null,
    details: null,
    draft: {},
    idempotencyKey: null,
    transactionId: null,
    result: null,
    processing: false,
    error: null,
};

const checkoutSlice = createSlice({
    name: 'checkout',
    initialState,
    reducers: {
        startCheckout: (_state, action: PayloadAction<string>) => ({
            ...initialState,
            step: 'payment-info' as const,
            productId: action.payload,
        }),
        saveDraft(state, action: PayloadAction<Draft>) {
            state.draft = action.payload;
        },
        saveDetails: {
            reducer(state, action: PayloadAction<CheckoutDetails, string, string>) {
                state.step = 'summary';
                state.details = action.payload;
                state.idempotencyKey = action.meta;
            },
            prepare: (details: CheckoutDetails) => ({ payload: details, meta: crypto.randomUUID() }),
        },
        paymentStarted(state) {
            state.processing = true;
            state.error = null;
        },
        transactionCreated(state, action: PayloadAction<string>) {
            state.transactionId = action.payload;
        },
        paymentFinished(state, action: PayloadAction<PaymentStatus>) {
            state.step = 'result';
            state.result = action.payload;
            state.details = null; // el token de la tarjeta ya no se necesita
            state.processing = false;
        },
        paymentFailed(state, action: PayloadAction<string>) {
            state.processing = false;
            state.error = action.payload;
        },
        cancelCheckout: () => initialState,
    },
});

export const {
    startCheckout, saveDraft, saveDetails, cancelCheckout,
    paymentStarted, transactionCreated, paymentFinished, paymentFailed,
} = checkoutSlice.actions;
export const checkoutReducer = checkoutSlice.reducer;