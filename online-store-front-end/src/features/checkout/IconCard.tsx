import type { CardBrand } from './card';

const LOGOS = { VISA: '/visa.svg', Mastercard: '/mastercard.svg' };

export default function BrandIcon({ brand }: { brand: CardBrand }) {
  if (!brand) {
    return <span aria-hidden="true" className="text-slate-400">--</span>;
  }
  return <img src={LOGOS[brand]} alt={brand} className="h-6 w-10 object-contain" />;
}