import { createHash } from 'node:crypto';
import type { ConfigService } from '@nestjs/config';
import { HttpPaymentGateway } from './http-payment-gateway';

const env: Record<string, string> = {
    PAYMENT_API_URL: 'http://gateway.test',
    PAYMENT_PUBLIC_KEY: 'pub',
    PAYMENT_PRIVATE_KEY: 'prv',
    PAYMENT_INTEGRITY_SECRET: 'secret',
};
const payment = {
    reference: 'ORD-1', amountInCents: 5000, customerEmail: 'ana@test.com',
    cardToken: 'tok', installments: 1, acceptanceToken: 'a', personalDataToken: 'b',
};

describe('HttpPaymentGateway', () => {
    const gateway = new HttpPaymentGateway({
        getOrThrow: (key: string) => env[key],
    } as unknown as ConfigService);
    const fetchMock = jest.fn();
    const realFetch = global.fetch;
    const reply = (data: unknown, status = 200) =>
        fetchMock.mockResolvedValue(new Response(JSON.stringify({ data }), { status }));

    beforeAll(() => { global.fetch = fetchMock; });
    afterAll(() => { global.fetch = realFetch; });
    beforeEach(() => fetchMock.mockReset());

    it('returns both acceptance tokens', async () => {
        reply({
            presigned_acceptance: { acceptance_token: 'a', permalink: 'u1' },
            presigned_personal_data_auth: { acceptance_token: 'b', permalink: 'u2' },
        });
        await expect(gateway.getAcceptanceTokens()).resolves.toEqual({
            terms: { token: 'a', permalink: 'u1' },
            personalData: { token: 'b', permalink: 'u2' },
        });
        expect(fetchMock.mock.calls[0][0]).toBe('http://gateway.test/merchants/pub');
    });

    it('signs the payment and uses the private key', async () => {
        reply({ id: 'g1', status: 'PENDING' });
        await expect(gateway.createCardPayment(payment)).resolves.toEqual({
            id: 'g1', status: 'PENDING',
        });
        const [, init] = fetchMock.mock.calls[0];
        const signature = createHash('sha256').update('ORD-15000COPsecret').digest('hex');
        expect(JSON.parse(init.body).signature).toBe(signature);
        expect(init.headers.Authorization).toBe('Bearer prv');
    });

    it('gets the status of a payment', async () => {
        reply({ id: 'g1', status: 'APPROVED' });
        await expect(gateway.getPayment('g1')).resolves.toEqual({ id: 'g1', status: 'APPROVED' });
    });

    it('throws when the gateway rejects the request', async () => {
        reply(null, 422);
        await expect(gateway.getPayment('g1')).rejects.toThrow('422');
    });
});