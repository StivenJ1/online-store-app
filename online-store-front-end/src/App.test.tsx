import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import { createStore } from './app/store';

const renderApp = (store = createStore()) =>
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );

describe('App', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });

  it('shows the products and starts the checkout', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [
        { id: '1', name: 'Mouse', description: 'd', imageUrl: 'x', priceInCents: 100, stock: 5 },
      ],
    });
    const store = createStore();
    renderApp(store);
    expect(await screen.findByText('Mouse')).toBeInTheDocument();
    expect(screen.getByText('Disponibles: 5')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/v1/products', undefined);

    fireEvent.click(screen.getByRole('button', { name: 'Pay with credit card' }));
    expect(store.getState().checkout.productId).toBe('1');
  });

  it('shows an error when the API fails', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    renderApp();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});