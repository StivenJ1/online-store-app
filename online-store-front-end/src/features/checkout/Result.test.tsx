import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { fakeApi } from '../../../test/fakeApi';
import { createStore } from '../../app/store';
import { paymentFinished, transactionCreated } from './checkoutSlice';
import Result from './Result';

describe('Result', () => {
  it('can check a pending payment again', async () => {
    globalThis.fetch = fakeApi({
      'GET /v1/transactions/t1/status': [200, { status: 'DECLINED' }],
    }) as typeof fetch;
    const store = createStore();
    store.dispatch(transactionCreated('t1'));
    store.dispatch(paymentFinished('PENDING'));
    render(
      <Provider store={store}>
        <Result />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Consultar de nuevo' }));
    expect(await screen.findByText('El pago fue rechazado.')).toBeInTheDocument();
  });
});