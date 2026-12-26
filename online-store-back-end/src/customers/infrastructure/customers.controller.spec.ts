import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import type { CreateCustomer } from '../application/create-customer';
import type { GetCustomer } from '../application/get-customer';
import { CustomersController } from './customers.controller';

const customer = { id: '1', fullName: 'Ana Perez', email: 'ana@test.com', phone: '3001234567' };

describe('CustomersController', () => {
    const create = { execute: jest.fn() };
    const get = { execute: jest.fn() };
    const controller = new CustomersController(
        create as unknown as CreateCustomer,
        get as unknown as GetCustomer,
    );

    beforeEach(() => jest.resetAllMocks());

    it('creates a customer', async () => {
        create.execute.mockResolvedValue({ ok: true, value: customer });
        await expect(controller.create(customer)).resolves.toEqual(customer);
    });

    it('masks personal data', async () => {
        get.execute.mockResolvedValue({ ok: true, value: customer });
        await expect(controller.findOne('1')).resolves.toEqual({
            ...customer, email: 'a***@test.com', phone: '***4567',
        });
    });

    it('responds 404 when not found', async () => {
        get.execute.mockResolvedValue({ ok: false, error: 'CUSTOMER_NOT_FOUND' });
        await expect(controller.findOne('1')).rejects.toThrow(NotFoundException);
    });

    it('responds 503 when unavailable', async () => {
        create.execute.mockResolvedValue({ ok: false, error: 'CUSTOMERS_UNAVAILABLE' });
        await expect(controller.create(customer)).rejects.toThrow(ServiceUnavailableException);
    });
});