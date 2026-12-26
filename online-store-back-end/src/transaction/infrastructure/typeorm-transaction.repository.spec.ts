import type { Repository } from 'typeorm';
import type { TransactionOrmEntity } from './transaction.orm-entity';
import { TypeOrmTransactionRepository } from './typeorm-transaction.repository';

const data = {
    idempotencyKey: 'key', productId: 'p1', customerId: 'c1', quantity: 1,
    delivery: { address: 'Calle 1', city: 'Bogota', region: 'Cundinamarca' },
    baseFeeInCents: 1, deliveryFeeInCents: 1, productAmountInCents: 1, totalInCents: 3,
};

describe('TypeOrmTransactionRepository', () => {
    const manager = { decrement: jest.fn(), save: jest.fn() };
    const orm = {
        findOneBy: jest.fn(),
        manager: { transaction: (work: (m: typeof manager) => unknown) => work(manager) },
    };
    const repository = new TypeOrmTransactionRepository(
        orm as unknown as Repository<TransactionOrmEntity>,
    );

    beforeEach(() => jest.resetAllMocks());

    it('finds by id and by idempotency key', async () => {
        await repository.findById('1');
        await repository.findByIdempotencyKey('key');
        expect(orm.findOneBy).toHaveBeenNthCalledWith(1, { id: '1' });
        expect(orm.findOneBy).toHaveBeenNthCalledWith(2, { idempotencyKey: 'key' });
    });

    it('saves nothing when there is no stock', async () => {
        manager.decrement.mockResolvedValue({ affected: 0 });
        await expect(repository.createPending(data)).resolves.toBeNull();
        expect(manager.save).not.toHaveBeenCalled();
    });

    it('saves the transaction and its delivery', async () => {
        manager.decrement.mockResolvedValue({ affected: 1 });
        manager.save.mockResolvedValue({ id: 't1' });
        await expect(repository.createPending(data)).resolves.toEqual({ id: 't1' });
        expect(manager.save).toHaveBeenLastCalledWith(expect.anything(), {
            ...data.delivery, transactionId: 't1',
        });
    });
});