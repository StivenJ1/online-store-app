import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createStore } from '../../app/store';
import { startCheckout } from './checkoutSlice';
import PaymentInfoModal from './PaymentInfoModal';

const acceptance = {
  terms: { token: 'a', permalink: 'http://t' },
  personalData: { token: 'b', permalink: 'http://p' },
};
const data = {
  'Número de tarjeta': '4242424242424242',
  'Nombre en la tarjeta': 'Ana Perez',
  'Vence (MM/AA)': '1299',
  CVC: '123',
  'Nombre completo': 'Ana Perez',
  Correo: 'ana@test.com',
  'Teléfono': '3001234567',
  'Dirección': 'Calle 1 # 2-3',
  Ciudad: 'Bogota',
  Departamento: 'Cundinamarca',
};

const reply = (body: unknown, ok = true) => ({
  ok, status: ok ? 200 : 422, json: async () => body,
});

describe('PaymentInfoModal', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(reply(acceptance));
    globalThis.fetch = fetchMock;
  });

  const open = () => {
    const store = createStore();
    store.dispatch(startCheckout('p1'));
    render(
      <Provider store={store}>
        <PaymentInfoModal />
      </Provider>,
    );
    return store;
  };

  const fillAndSubmit = async () => {
    for (const [label, value] of Object.entries(data)) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.change(screen.getByLabelText('Cuotas'), { target: { value: '3' } });
    for (const box of screen.getAllByRole('checkbox')) fireEvent.click(box);
    const button = screen.getByRole('button', { name: 'Continuar' });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
  };

  it('saves the token and never the card number', async () => {
    fetchMock.mockResolvedValueOnce(reply({ data: { id: 'tok_1' } }));
    const store = open();
    await fillAndSubmit();

    await waitFor(() => expect(store.getState().checkout.step).toBe('summary'));
    expect(store.getState().checkout.details?.card).toEqual({
      token: 'tok_1', brand: 'VISA', lastFour: '4242', installments: 3,
    });
    expect(JSON.stringify(store.getState())).not.toContain('4242424242424242');
  });

  it('shows an error when the gateway rejects the card', async () => {
    fetchMock.mockResolvedValueOnce(reply({}, false));
    open();
    await fillAndSubmit();
    expect(await screen.findByRole('alert')).toHaveTextContent('validar la tarjeta');
  });

  it('shows field errors and does not call the gateway', async () => {
    open();
    for (const box of screen.getAllByRole('checkbox')) fireEvent.click(box);
    const button = screen.getByRole('button', { name: 'Continuar' });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    expect(screen.getByText('Correo inválido')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('closes with the Escape key', () => {
    const store = open();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(store.getState().checkout.step).toBe('product');
  });

  it('warns when the acceptance tokens cannot be loaded', async () => {
    fetchMock.mockReset();
    fetchMock.mockRejectedValueOnce(new Error('down'));
    open();
    expect(await screen.findByRole('alert')).toHaveTextContent('pasarela');
  });
});