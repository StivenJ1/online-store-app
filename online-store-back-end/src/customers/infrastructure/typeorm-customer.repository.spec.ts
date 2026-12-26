import type { Repository } from 'typeorm';
import type { CustomerOrmEntity } from './customer.orm-entity';
import { TypeOrmCustomerRepository } from './typeorm-customer.repository';

const data = { fullName: 'Ana Perez', email: 'ana@test.com', phone: '3001234567' };

describe('TypeOrmCustomerRepository', () => {
    const orm = { upsert: jest.fn(), findOneByOrFail: jest.fn(), findOneBy: jest.fn() };
    const repository = new TypeOrmCustomerRepository(
        orm as unknown as Repository<CustomerOrmEntity>,
    );

    beforeEach(() => jest.resetAllMocks());

    it('upserts by email and returns the saved customer', async () => {
        orm.findOneByOrFail.mockResolvedValue({ id: '1', ...data });
        await expect(repository.save(data)).resolves.toEqual({ id: '1', ...data });
        expect(orm.upsert).toHaveBeenCalledWith(data, ['email']);
        expect(orm.findOneByOrFail).toHaveBeenCalledWith({ email: data.email });
    });

    it('finds a customer by id', async () => {
        orm.findOneBy.mockResolvedValue(null);
        await expect(repository.findById('1')).resolves.toBeNull();
        expect(orm.findOneBy).toHaveBeenCalledWith({ id: '1' });
    });
});