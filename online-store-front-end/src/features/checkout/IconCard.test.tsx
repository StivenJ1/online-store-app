import { render, screen } from '@testing-library/react';
import BrandIcon from './IconCard';

describe('BrandIcon', () => {
  it('shows a placeholder without a brand', () => {
    render(<BrandIcon brand={null} />);
    expect(screen.getByText('--')).toBeInTheDocument();
  });

  it.each([
    ['VISA', '/visa.svg'],
    ['Mastercard', '/mastercard.svg'],
  ] as const)('shows the %s logo', (brand, src) => {
    render(<BrandIcon brand={brand} />);
    expect(screen.getByRole('img', { name: brand })).toHaveAttribute('src', src);
  });
});