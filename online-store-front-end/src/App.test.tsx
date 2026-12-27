import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import { createStore } from './app/store';

const renderApp = () =>
  render(
    <Provider store={createStore()}>
      <App />
    </Provider>,
  );

describe('App', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });

  it('shows the products with their stock', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [{ id: '1', name: 'Mouse', stock: 5 }],
    });
    renderApp();
    expect(await screen.findByText('Mouse')).toBeInTheDocument();
    expect(screen.getByText('Disponibles: 5')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/products');
  });

  it('shows an error when the API fails', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    renderApp();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});