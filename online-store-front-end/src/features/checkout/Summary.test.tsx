import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { details, product } from '../../../test/checkoutData';
import { fakeApi } from '../../../test/fakeApi';
import App from '../../App';
import { createStore } from '../../app/store';
import { saveDetails, startCheckout } from './checkoutSlice';

type Routes = Parameters<typeof fakeApi>[0];

const open = async (routes: Routes) => {
  globalThis.fetch = fakeApi({ 'GET /v1/products': [200, [product]], ...routes }) as typeof fetch;
  const store = createStore();
  store.dispatch(startCheckout('p1'));
  store.dispatch(saveDetails(details));
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
  await screen.findByRole('dialog', { name: 'Resumen del pago' });
  return store;
};

const fees: Routes = {
  'GET /fees': [200, { baseFeeInCents: 300000, deliveryFeeInCents: 1000000 }],
};

describe('Summary and Result', () => {
  it('shows the total, pays and returns to the store', async () => {
    const store = await open({
      ...fees,
      'POST /v1/customers': [201, { id: 'c1' }],
      'POST /v1/transactions': [201, { id: 't1' }],
      'POST /v1/transactions/t1/pay': [200, {}],
      'GET /v1/transactions/t1/status': [200, { status: 'APPROVED' }],
    });
    expect(await screen.findByText(/23\.000/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Pagar' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Pago aprobado');

    fireEvent.click(screen.getByRole('button', { name: 'Volver a la tienda' }));
    expect(store.getState().checkout.step).toBe('product');
  });

  it('can be cancelled before paying', async () => {
    const store = await open(fees);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(store.getState().checkout.step).toBe('product');
  });

  it('warns when the fees cannot be loaded', async () => {
    await open({});
    expect(await screen.findByRole('alert')).toHaveTextContent('calcular el total');
    expect(screen.getByRole('button', { name: 'Pagar' })).toBeDisabled();
  });
});