import { initialState, type CheckoutState } from '../features/checkout/checkoutSlice';
import type { AppStore } from './store';

const KEY = 'checkout';

export function loadCheckout(): CheckoutState {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
        return { ...initialState, ...saved, processing: false, error: null };
    } catch {
        return initialState;
    }
}

export function persistCheckout(store: AppStore) {
    store.subscribe(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(store.getState().checkout));
        } catch {
        }
    });
}