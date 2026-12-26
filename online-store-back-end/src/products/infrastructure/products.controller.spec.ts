import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import type { GetProduct } from '../application/get-product';
import type { ListProducts } from '../application/list-products';
import { ProductsController } from './products.controller';

describe('ProductsController', () => {
    const list = { execute: jest.fn() };
    const get = { execute: jest.fn() };
    const controller = new ProductsController(
        list as unknown as ListProducts,
        get as unknown as GetProduct,
    );

    beforeEach(() => jest.resetAllMocks());

    it('returns the list', async () => {
        list.execute.mockResolvedValue({ ok: true, value: [] });
        await expect(controller.findAll()).resolves.toEqual([]);
    });

    it('returns one product', async () => {
        get.execute.mockResolvedValue({ ok: true, value: { id: '1' } });
        await expect(controller.findOne('1')).resolves.toEqual({ id: '1' });
    });

    it('responds 404 when not found', async () => {
        get.execute.mockResolvedValue({ ok: false, error: 'PRODUCT_NOT_FOUND' });
        await expect(controller.findOne('1')).rejects.toThrow(NotFoundException);
    });

    it('responds 503 when unavailable', async () => {
        list.execute.mockResolvedValue({ ok: false, error: 'PRODUCTS_UNAVAILABLE' });
        await expect(controller.findAll()).rejects.toThrow(ServiceUnavailableException);
    });
});