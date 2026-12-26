import { CreateTransaction } from './create-transaction';

const data = {
    idempotencyKey: 'key', productId: 'p1', customerId: 'c1', quantity: 2,
    delivery: { address: 'Calle 1', city: 'Bogota', region: 'Cundinamarca' },
};
const fees = { baseFeeInCents: 100, deliveryFeeInCents: 200 };
const saved = { id: 't1', ...data };

describe('CreateTransaction', () => {
    const transactions = {
        findById: jest.fn(), findByIdempotencyKey: jest.fn(), createPending: jest.fn(),
    };
    const products = { findAll: jest.fn(), findById: jest.fn() };
    const customers = { save: jest.fn(), findById: jest.fn() };
    const useCase = new CreateTransaction(transactions, products, customers, fees);

    beforeEach(() => {
        jest.resetAllMocks();
        transactions.findByIdempotencyKey.mockResolvedValue(null);
        products.findById.mockResolvedValue({ priceInCents: 1000 });
        customers.findById.mockResolvedValue({ id: 'c1' });
        transactions.createPending.mockResolvedValue(saved);
    });

    const failsWith = (error: string) =>
        expect(useCase.execute(data)).resolves.toEqual({ ok: false, error });

    it('creates a transaction with amounts from the backend', async () => {
        await expect(useCase.execute(data)).resolves.toEqual({ ok: true, value: saved });
        expect(transactions.createPending).toHaveBeenCalledWith({
            ...data, ...fees, productAmountInCents: 2000, totalInCents: 2300,
        });
    });

    it('returns the existing one when the request is repeated', async () => {
        transactions.findByIdempotencyKey.mockResolvedValue(saved);
        await expect(useCase.execute(data)).resolves.toEqual({ ok: true, value: saved });
        expect(transactions.createPending).not.toHaveBeenCalled();
    });

    it('rejects a reused key with different data', async () => {
        transactions.findByIdempotencyKey.mockResolvedValue({ ...saved, quantity: 1 });
        await failsWith('IDEMPOTENCY_CONFLICT');
    });

    it('fails when the product does not exist', async () => {
        products.findById.mockResolvedValue(null);
        await failsWith('PRODUCT_NOT_FOUND');
    });

    it('fails when the customer does not exist', async () => {
        customers.findById.mockResolvedValue(null);
        await failsWith('CUSTOMER_NOT_FOUND');
    });

    it('fails when there is no stock', async () => {
        transactions.createPending.mockResolvedValue(null);
        await failsWith('OUT_OF_STOCK');
    });

    it('recovers the twin request that won the race', async () => {
        transactions.createPending.mockRejectedValue(new Error('duplicate key'));
        transactions.findByIdempotencyKey
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(saved);
        await expect(useCase.execute(data)).resolves.toEqual({ ok: true, value: saved });
    });

    it('fails when saving fails', async () => {
        transactions.createPending.mockRejectedValue(new Error('down'));
        await failsWith('TRANSACTIONS_UNAVAILABLE');
    });

    it('fails when the database is down', async () => {
        transactions.findByIdempotencyKey.mockRejectedValue(new Error('down'));
        await failsWith('TRANSACTIONS_UNAVAILABLE');
    });
});