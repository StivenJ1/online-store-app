import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CheckoutDetails {
    customer: { fullName: string; email: string; phone: string };
    delivery: { address: string; city: string; region: string };
    card: { token: string; brand: string; lastFour: string; installments: number };
    acceptance: { acceptanceToken: string; personalDataToken: string };
}

interface CheckoutState {
    step: 'product' | 'payment-info' | 'summary';
    productId: string | null;
    details: CheckoutDetails | null;
}

const initialState: CheckoutState = { step: 'product', productId: null, details: null };

const checkoutSlice = createSlice({
    name: 'checkout',
    initialState,
    reducers: {
        startCheckout(state, action: PayloadAction<string>) {
            state.step = 'payment-info';
            state.productId = action.payload;
        },
        saveDetails(state, action: PayloadAction<CheckoutDetails>) {
            state.step = 'summary';
            state.details = action.payload;
        },
        cancelCheckout: () => initialState,
    },
});

export const { startCheckout, saveDetails, cancelCheckout } = checkoutSlice.actions;
export const checkoutReducer = checkoutSlice.reducer;