import { ServiceUnavailableException, UnprocessableEntityException } from '@nestjs/common';
import type { PayTransaction } from '../application/pay-transaction';
import type { SyncTransaction } from '../application/sync-transaction';
import type { PayTransactionDto } from './pay-transaction.dto';
import { PayController } from './pay.controller';

describe('PayController', () => {
    const pay = { execute: jest.fn() };
    const sync = { execute: jest.fn() };
    const controller = new PayController(
        pay as unknown as PayTransaction,
        sync as unknown as SyncTransaction,
    );
    const body = {} as PayTransactionDto;

    beforeEach(() => jest.resetAllMocks());

    it('returns the paid transaction', async () => {
        pay.execute.mockResolvedValue({ ok: true, value: { id: '1' } });
        await expect(controller.pay('1', body)).resolves.toEqual({ id: '1' });
    });

    it('responds 422 when the payment is rejected', async () => {
        pay.execute.mockResolvedValue({ ok: false, error: 'PAYMENT_REJECTED' });
        await expect(controller.pay('1', body)).rejects.toThrow(UnprocessableEntityException);
    });

    it('responds 503 when the status is unavailable', async () => {
        sync.execute.mockResolvedValue({ ok: false, error: 'TRANSACTIONS_UNAVAILABLE' });
        await expect(controller.status('1')).rejects.toThrow(ServiceUnavailableException);
    });
});