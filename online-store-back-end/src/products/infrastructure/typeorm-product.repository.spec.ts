import type { Repository } from 'typeorm';
import type { ProductOrmEntity } from './product.orm-entity';
import { TypeOrmProductRepository } from './typeorm-product.repository';

describe('TypeOrmProductRepository', () => {
    const orm = { find: jest.fn(), findOneBy: jest.fn() };
    const repository = new TypeOrmProductRepository(
        orm as unknown as Repository<ProductOrmEntity>,
    );

    beforeEach(() => jest.resetAllMocks());

    it('lists products ordered by name', async () => {
        orm.find.mockResolvedValue([]);
        await expect(repository.findAll()).resolves.toEqual([]);
        expect(orm.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
    });

    it('finds a product by id', async () => {
        orm.findOneBy.mockResolvedValue(null);
        await expect(repository.findById('1')).resolves.toBeNull();
        expect(orm.findOneBy).toHaveBeenCalledWith({ id: '1' });
    });
});