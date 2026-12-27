import { PayTransaction } from './pay-transaction';
import { PaymentRejectedError } from './payment-gateway';

const card = { cardToken: 't', installments: 1, acceptanceToken: 'a', personalDataToken: 'b' };
const transaction = { id: 't1', customerId: 'c1', reference: 'ORD-1', totalInCents: 500 };

describe('PayTransaction', () => {
    const transactions = {
        findById: jest.fn(), findByIdempotencyKey: jest.fn(), createPending: jest.fn(),
    };
    const payments = { claim: jest.fn(), saveGatewayId: jest.fn(), finalize: jest.fn() };
    const gateway = {
        getAcceptanceTokens: jest.fn(), createCardPayment: jest.fn(), getPayment: jest.fn(),
    };
    const customers = { save: jest.fn(), findById: jest.fn() };
    const useCase = new PayTransaction(transactions, payments, gateway, customers);

    beforeEach(() => {
        jest.resetAllMocks();
        transactions.findById.mockResolvedValue(transaction);
        customers.findById.mockResolvedValue({ email: 'ana@test.com' });
        payments.claim.mockResolvedValue(true);
        gateway.createCardPayment.mockResolvedValue({ id: 'g1', status: 'PENDING' });
    });

    const failsWith = (error: string) =>
        expect(useCase.execute('t1', card)).resolves.toEqual({ ok: false, error });

    it('charges the total stored in the backend', async () => {
        await expect(useCase.execute('t1', card)).resolves.toEqual({
            ok: true, value: transaction,
        });
        expect(gateway.createCardPayment).toHaveBeenCalledWith({
            ...card, reference: 'ORD-1', amountInCents: 500, customerEmail: 'ana@test.com',
        });
        expect(payments.saveGatewayId).toHaveBeenCalledWith('t1', 'g1');
        expect(payments.finalize).not.toHaveBeenCalled();
    });

    it('finalizes when the answer is immediate', async () => {
        gateway.createCardPayment.mockResolvedValue({ id: 'g1', status: 'APPROVED' });
        await useCase.execute('t1', card);
        expect(payments.finalize).toHaveBeenCalledWith('t1', 'APPROVED');
    });

    it('does not charge twice', async () => {
        payments.claim.mockResolvedValue(false);
        await failsWith('ALREADY_PROCESSED');
        expect(gateway.createCardPayment).not.toHaveBeenCalled();
    });

    it('fails when the transaction does not exist', async () => {
        transactions.findById.mockResolvedValue(null);
        await failsWith('TRANSACTION_NOT_FOUND');
    });

    it('releases the stock when the gateway rejects', async () => {
        gateway.createCardPayment.mockRejectedValue(new PaymentRejectedError('422'));
        await failsWith('PAYMENT_REJECTED');
        expect(payments.finalize).toHaveBeenCalledWith('t1', 'ERROR');
    });

    it('keeps it pending when the result is unknown', async () => {
        gateway.createCardPayment.mockRejectedValue(new Error('timeout'));
        await failsWith('PAYMENT_UNAVAILABLE');
        expect(payments.finalize).not.toHaveBeenCalled();
    });

    it('does not charge without a customer', async () => {
        customers.findById.mockResolvedValue(null);
        await failsWith('PAYMENT_UNAVAILABLE');
        expect(payments.claim).not.toHaveBeenCalled();
    });

    it('fails if the transaction disappears after paying', async () => {
        transactions.findById.mockResolvedValueOnce(transaction).mockResolvedValueOnce(null);
        await failsWith('TRANSACTION_NOT_FOUND');
    });
});