import { details } from '../../../test/checkoutData';
import { fakeApi } from '../../../test/fakeApi';
import { createStore } from '../../app/store';
import { saveDetails, startCheckout, transactionCreated } from './checkoutSlice';
import { payOrder, waitForResult } from './payOrder';

type Routes = Parameters<typeof fakeApi>[0];

const routes: Routes = {
    'POST /v1/customers': [201, { id: 'c1' }],
    'POST /v1/transactions': [201, { id: 't1', status: 'PENDING' }],
    'POST /v1/transactions/t1/pay': [200, { id: 't1', status: 'PENDING' }],
    'GET /v1/transactions/t1/status': [200, { id: 't1', status: 'APPROVED' }],
};

const ready = () => {
    const store = createStore();
    store.dispatch(startCheckout('p1'));
    store.dispatch(saveDetails(details));
    return store;
};

const use = (overrides: Routes = {}) => {
    const api = fakeApi({ ...routes, ...overrides });
    globalThis.fetch = api as typeof fetch;
    return api;
};

const paths = (api: ReturnType<typeof fakeApi>) => api.mock.calls.map(([url]) => url);

describe('payOrder', () => {
    it('creates, pays and stores the final status', async () => {
        use();
        const store = ready();
        await store.dispatch(payOrder(0));
        expect(store.getState().checkout).toMatchObject({
            step: 'result', result: 'APPROVED', transactionId: 't1', processing: false,
        });
    });

    it('does not create another transaction when one exists', async () => {
        const api = use();
        const store = ready();
        store.dispatch(transactionCreated('t1'));
        await store.dispatch(payOrder(0));
        expect(paths(api)).not.toContain('http://api.test/v1/transactions');
    });

    it('asks for the status even if the payment request fails', async () => {
        use({
            'POST /v1/transactions/t1/pay': [422, { message: 'PAYMENT_REJECTED' }],
            'GET /v1/transactions/t1/status': [200, { status: 'ERROR' }],
        });
        const store = ready();
        await store.dispatch(payOrder(0));
        expect(store.getState().checkout.result).toBe('ERROR');
    });

    it.each([
        ['OUT_OF_STOCK', 'El producto se agotó.'],
        ['OTHER', 'No pudimos crear la compra.'],
    ])('stays on the summary when creation fails with %s', async (message, shown) => {
        use({ 'POST /v1/transactions': [409, { message }] });
        const store = ready();
        await store.dispatch(payOrder(0));
        expect(store.getState().checkout).toMatchObject({ step: 'summary', error: shown });
    });

    it('does nothing without details', async () => {
        const api = use();
        await createStore().dispatch(payOrder(0));
        expect(api).not.toHaveBeenCalled();
    });

    it('gives up as pending after the last attempt', async () => {
        const api = use({ 'GET /v1/transactions/t1/status': [503, null] });
        await expect(waitForResult('t1', 3, 0)).resolves.toBe('PENDING');
        expect(api).toHaveBeenCalledTimes(3);
    });
});