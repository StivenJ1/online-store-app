import { SyncTransaction } from './sync-transaction';

const pending = { id: 't1', status: 'PENDING', gatewayTransactionId: 'g1' };
const approved = { ...pending, status: 'APPROVED' };

describe('SyncTransaction', () => {
    const transactions = {
        findById: jest.fn(), findByIdempotencyKey: jest.fn(), createPending: jest.fn(),
    };
    const payments = { claim: jest.fn(), saveGatewayId: jest.fn(), finalize: jest.fn() };
    const gateway = {
        getAcceptanceTokens: jest.fn(), createCardPayment: jest.fn(), getPayment: jest.fn(),
    };
    const useCase = new SyncTransaction(transactions, payments, gateway);

    beforeEach(() => jest.resetAllMocks());

    it('saves the final status from the gateway', async () => {
        transactions.findById.mockResolvedValueOnce(pending).mockResolvedValueOnce(approved);
        gateway.getPayment.mockResolvedValue({ id: 'g1', status: 'APPROVED' });
        await expect(useCase.execute('t1')).resolves.toEqual({ ok: true, value: approved });
        expect(payments.finalize).toHaveBeenCalledWith('t1', 'APPROVED');
    });

    it('changes nothing while the gateway says pending', async () => {
        transactions.findById.mockResolvedValue(pending);
        gateway.getPayment.mockResolvedValue({ id: 'g1', status: 'PENDING' });
        await useCase.execute('t1');
        expect(payments.finalize).not.toHaveBeenCalled();
    });

    it('does not call the gateway for a finished transaction', async () => {
        transactions.findById.mockResolvedValue(approved);
        await useCase.execute('t1');
        expect(gateway.getPayment).not.toHaveBeenCalled();
    });

    it('fails when it does not exist', async () => {
        transactions.findById.mockResolvedValue(null);
        await expect(useCase.execute('t1')).resolves.toEqual({
            ok: false, error: 'TRANSACTION_NOT_FOUND',
        });
    });

    it('fails when something is unavailable', async () => {
        transactions.findById.mockRejectedValue(new Error('down'));
        await expect(useCase.execute('t1')).resolves.toEqual({
            ok: false, error: 'TRANSACTIONS_UNAVAILABLE',
        });
    });
});