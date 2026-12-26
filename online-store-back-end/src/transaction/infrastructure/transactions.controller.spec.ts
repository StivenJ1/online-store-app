import { ConflictException, NotFoundException } from '@nestjs/common';
import type { CreateTransaction } from '../application/create-transaction';
import type { GetTransaction } from '../application/get-transaction';
import type { CreateTransactionDto } from './create-transaction.dto';
import { TransactionsController } from './transactions.controller';

describe('TransactionsController', () => {
    const create = { execute: jest.fn() };
    const get = { execute: jest.fn() };
    const controller = new TransactionsController(
        create as unknown as CreateTransaction,
        get as unknown as GetTransaction,
    );
    const body = {} as CreateTransactionDto;

    beforeEach(() => jest.resetAllMocks());

    it('returns the created transaction', async () => {
        create.execute.mockResolvedValue({ ok: true, value: { id: '1' } });
        await expect(controller.create(body)).resolves.toEqual({ id: '1' });
    });

    it('responds 409 when out of stock', async () => {
        create.execute.mockResolvedValue({ ok: false, error: 'OUT_OF_STOCK' });
        await expect(controller.create(body)).rejects.toThrow(ConflictException);
    });

    it('responds 404 when not found', async () => {
        get.execute.mockResolvedValue({ ok: false, error: 'TRANSACTION_NOT_FOUND' });
        await expect(controller.findOne('1')).rejects.toThrow(NotFoundException);
    });
});