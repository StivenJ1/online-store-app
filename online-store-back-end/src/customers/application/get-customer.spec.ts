import { GetCustomer } from './get-customer';

describe('GetCustomer', () => {
    const repository = { save: jest.fn(), findById: jest.fn() };
    const useCase = new GetCustomer(repository);

    beforeEach(() => jest.resetAllMocks());

    it('returns the customer', async () => {
        repository.findById.mockResolvedValue({ id: '1' });
        await expect(useCase.execute('1')).resolves.toEqual({ ok: true, value: { id: '1' } });
    });

    it('fails when the customer does not exist', async () => {
        repository.findById.mockResolvedValue(null);
        await expect(useCase.execute('1')).resolves.toEqual({
            ok: false, error: 'CUSTOMER_NOT_FOUND',
        });
    });

    it('fails when the repository throws', async () => {
        repository.findById.mockRejectedValue(new Error('down'));
        await expect(useCase.execute('1')).resolves.toEqual({
            ok: false, error: 'CUSTOMERS_UNAVAILABLE',
        });
    });
});