import { GetDelivery } from './get-delivery';

describe('GetDelivery', () => {
    const repository = { findByTransactionId: jest.fn() };
    const useCase = new GetDelivery(repository);

    beforeEach(() => jest.resetAllMocks());

    it('returns the delivery', async () => {
        repository.findByTransactionId.mockResolvedValue({ id: 'd1' });
        await expect(useCase.execute('t1')).resolves.toEqual({ ok: true, value: { id: 'd1' } });
    });

    it('fails when it does not exist', async () => {
        repository.findByTransactionId.mockResolvedValue(null);
        await expect(useCase.execute('t1')).resolves.toEqual({
            ok: false, error: 'DELIVERY_NOT_FOUND',
        });
    });

    it('fails when the repository throws', async () => {
        repository.findByTransactionId.mockRejectedValue(new Error('down'));
        await expect(useCase.execute('t1')).resolves.toEqual({
            ok: false, error: 'DELIVERIES_UNAVAILABLE',
        });
    });
});