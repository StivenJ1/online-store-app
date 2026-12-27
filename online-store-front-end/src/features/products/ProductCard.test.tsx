import { fireEvent, render, screen } from '@testing-library/react';
import ProductCard from './ProductCard';

const product = {
  id: '1', name: 'Mouse', description: 'Mouse vertical', imageUrl: '/mouse.webp',
  priceInCents: 14500000, stock: 5,
};

describe('ProductCard', () => {
  it('shows the product and its price in pesos', () => {
    render(<ProductCard product={product} onPay={jest.fn()} />);
    expect(screen.getByRole('img', { name: 'Mouse' })).toHaveAttribute('src', '/mouse.webp');
    expect(screen.getByText('Mouse vertical')).toBeInTheDocument();
    expect(screen.getByText(/145\.000/)).toBeInTheDocument();
  });

  it('notifies which product is being paid', () => {
    const onPay = jest.fn();
    render(<ProductCard product={product} onPay={onPay} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pay with credit card' }));
    expect(onPay).toHaveBeenCalledWith('1');
  });

  it('disables the button when sold out', () => {
    render(<ProductCard product={{ ...product, stock: 0 }} onPay={jest.fn()} />);
    expect(screen.getByText('Agotado')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });
});