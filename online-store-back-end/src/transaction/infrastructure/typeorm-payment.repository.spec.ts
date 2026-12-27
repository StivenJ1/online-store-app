import type { Repository } from 'typeorm';
import type { TransactionOrmEntity } from './transaction.orm-entity';
import { TypeOrmPaymentRepository } from './typeorm-payment.repository';

describe('TypeOrmPaymentRepository', () => {
    const manager = { update: jest.fn(), findOneByOrFail: jest.fn(), increment: jest.fn() };
    const orm = {
        update: jest.fn(),
        manager: { transaction: (work: (m: typeof manager) => unknown) => work(manager) },
    };
    const repository = new TypeOrmPaymentRepository(
        orm as unknown as Repository<TransactionOrmEntity>,
    );

    beforeEach(() => {
        jest.resetAllMocks();
        manager.update.mockResolvedValue({ affected: 1 });
        manager.findOneByOrFail.mockResolvedValue({ productId: 'p1', quantity: 2 });
    });

    it('claims only once', async () => {
        orm.update.mockResolvedValueOnce({ affected: 1 }).mockResolvedValueOnce({ affected: 0 });
        await expect(repository.claim('t1')).resolves.toBe(true);
        await expect(repository.claim('t1')).resolves.toBe(false);
    });

    it('saves the gateway id', async () => {
        await repository.saveGatewayId('t1', 'g1');
        expect(orm.update).toHaveBeenCalledWith({ id: 't1' }, { gatewayTransactionId: 'g1' });
    });

    it('assigns the delivery when approved', async () => {
        await repository.finalize('t1', 'APPROVED');
        expect(manager.update).toHaveBeenLastCalledWith(
            expect.anything(), { transactionId: 't1' }, { status: 'ASSIGNED' },
        );
        expect(manager.increment).not.toHaveBeenCalled();
    });

    it('returns the stock when declined', async () => {
        await repository.finalize('t1', 'DECLINED');
        expect(manager.increment).toHaveBeenCalledWith(
            expect.anything(), { id: 'p1' }, 'stock', 2,
        );
    });

    it('does nothing if it was already finished', async () => {
        manager.update.mockResolvedValue({ affected: 0 });
        await repository.finalize('t1', 'DECLINED');
        expect(manager.update).toHaveBeenCalledTimes(1);
        expect(manager.increment).not.toHaveBeenCalled();
    });
});