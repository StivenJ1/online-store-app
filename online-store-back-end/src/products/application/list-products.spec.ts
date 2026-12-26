import { ListProducts } from './list-products';

describe('ListProducts', () => {
    const repository = { findAll: jest.fn(), findById: jest.fn() };
    const useCase = new ListProducts(repository);

    beforeEach(() => jest.resetAllMocks());

    it('returns the products', async () => {
        repository.findAll.mockResolvedValue([]);
        await expect(useCase.execute()).resolves.toEqual({ ok: true, value: [] });
    });

    it('fails when the repository throws', async () => {
        repository.findAll.mockRejectedValue(new Error('down'));
        await expect(useCase.execute()).resolves.toEqual({
            ok: false, error: 'PRODUCTS_UNAVAILABLE',
        });
    });
});