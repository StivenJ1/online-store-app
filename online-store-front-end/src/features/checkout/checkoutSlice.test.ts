import { cancelCheckout, checkoutReducer, startCheckout } from './checkoutSlice';

describe('checkoutSlice', () => {
    it('moves to the payment info step with the chosen product', () => {
        const state = checkoutReducer(undefined, startCheckout('1'));
        expect(state).toMatchObject({ step: 'payment-info', productId: '1', details: null });
    });

    it('returns to the product page when cancelled', () => {
        const started = checkoutReducer(undefined, startCheckout('1'));
        expect(checkoutReducer(started, cancelCheckout()).step).toBe('product');
    });
});