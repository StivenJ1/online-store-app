import { Product } from '../domain/products';
import { GetProduct } from './get-product';

const product: Product = {
    id: '1', name: 'Mouse', description: 'Mouse', imageUrl: 'img',
    priceInCents: 1000, stock: 5,
};

describe('GetProduct', () => {
    const repository = { findAll: jest.fn(), findById: jest.fn() };
    const useCase = new GetProduct(repository);

    beforeEach(() => jest.resetAllMocks());

    it('returns the product', async () => {
        repository.findById.mockResolvedValue(product);
        await expect(useCase.execute('1')).resolves.toEqual({ ok: true, value: product });
        expect(repository.findById).toHaveBeenCalledWith('1');
    });

    it('fails when the product does not exist', async () => {
        repository.findById.mockResolvedValue(null);
        await expect(useCase.execute('1')).resolves.toEqual({
            ok: false, error: 'PRODUCT_NOT_FOUND',
        });
    });

    it('fails when the repository throws', async () => {
        repository.findById.mockRejectedValue(new Error('down'));
        await expect(useCase.execute('1')).resolves.toEqual({
            ok: false, error: 'PRODUCTS_UNAVAILABLE',
        });
    });
});