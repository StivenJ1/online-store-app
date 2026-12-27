import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { details, product } from '../../test/checkoutData';
import { fakeApi } from '../../test/fakeApi';
import App from '../App';
import {
  initialState, saveDetails, saveDraft, startCheckout, transactionCreated,
} from '../features/checkout/checkoutSlice';
import { loadCheckout, persistCheckout } from './persistence';
import { createStore } from './store';

describe('persistence', () => {
  beforeEach(() => localStorage.clear());

  it('restores the progress after a refresh', () => {
    const store = createStore(loadCheckout());
    persistCheckout(store);
    store.dispatch(startCheckout('p1'));
    store.dispatch(saveDraft({ city: 'Bogota' }));

    expect(loadCheckout()).toMatchObject({
      step: 'payment-info', productId: 'p1', draft: { city: 'Bogota' },
    });
  });

  it('starts clean when the saved data is broken', () => {
    localStorage.setItem('checkout', '{');
    expect(loadCheckout()).toEqual(initialState);
  });

  it('resumes a payment that was in progress', async () => {
    globalThis.fetch = fakeApi({
      'GET /v1/products': [200, [product]],
      'GET /v1/fees': [200, { baseFeeInCents: 1, deliveryFeeInCents: 1 }],
      'POST /v1/transactions/t1/pay': [409, { message: 'ALREADY_PROCESSED' }],
      'GET /v1/transactions/t1/status': [200, { status: 'APPROVED' }],
    }) as typeof fetch;
    const store = createStore();
    store.dispatch(startCheckout('p1'));
    store.dispatch(saveDetails(details));
    store.dispatch(transactionCreated('t1'));

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(await screen.findByRole('status')).toHaveTextContent('Pago aprobado');
    expect(store.getState().checkout.details).toBeNull();
  });
});