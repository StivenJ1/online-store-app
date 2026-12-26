import { calculateAmounts } from './transaction';

describe('calculateAmounts', () => {
    it('adds the fees to the product amount', () => {
        const fees = { baseFeeInCents: 100, deliveryFeeInCents: 200 };
        expect(calculateAmounts(1000, 3, fees)).toEqual({
            ...fees, productAmountInCents: 3000, totalInCents: 3300,
        });
    });
});