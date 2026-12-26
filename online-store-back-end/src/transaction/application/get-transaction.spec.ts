import { GetTransaction } from './get-transaction';

describe('GetTransaction', () => {
    const repository = {
        findById: jest.fn(), findByIdempotencyKey: jest.fn(), createPending: jest.fn(),
    };
    const useCase = new GetTransaction(repository);

    beforeEach(() => jest.resetAllMocks());

    it('returns the transaction', async () => {
        repository.findById.mockResolvedValue({ id: '1' });
        await expect(useCase.execute('1')).resolves.toEqual({ ok: true, value: { id: '1' } });
    });

    it('fails when it does not exist', async () => {
        repository.findById.mockResolvedValue(null);
        await expect(useCase.execute('1')).resolves.toEqual({
            ok: false, error: 'TRANSACTION_NOT_FOUND',
        });
    });

    it('fails when the repository throws', async () => {
        repository.findById.mockRejectedValue(new Error('down'));
        await expect(useCase.execute('1')).resolves.toEqual({
            ok: false, error: 'TRANSACTIONS_UNAVAILABLE',
        });
    });
});