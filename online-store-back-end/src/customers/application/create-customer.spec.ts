import { CreateCustomer } from './create-customer';

const data = { fullName: 'Ana Perez', email: 'ana@test.com', phone: '3001234567' };

describe('CreateCustomer', () => {
    const repository = { save: jest.fn(), findById: jest.fn() };
    const useCase = new CreateCustomer(repository);

    beforeEach(() => jest.resetAllMocks());

    it('saves and returns the customer', async () => {
        repository.save.mockResolvedValue({ id: '1', ...data });
        await expect(useCase.execute(data)).resolves.toEqual({
            ok: true, value: { id: '1', ...data },
        });
        expect(repository.save).toHaveBeenCalledWith(data);
    });

    it('fails when the repository throws', async () => {
        repository.save.mockRejectedValue(new Error('down'));
        await expect(useCase.execute(data)).resolves.toEqual({
            ok: false, error: 'CUSTOMERS_UNAVAILABLE',
        });
    });
});