import { formatPrice } from '../../shared/formatPrice';
import type { Product } from './products.interface';

interface Props {
  product: Product;
  onPay: (productId: string) => void;
}

export default function ProductCard({ product, onPay }: Props) {
  const soldOut = product.stock === 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <img
        src={product.imageUrl}
        alt={product.name}
        width={600}
        height={375}
        loading="lazy"
        decoding="async"
        className="aspect-16/10 w-full bg-slate-100 object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-base font-semibold wrap-break-word">{product.name}</h3>
        <p className="line-clamp-2 text-sm text-slate-600">{product.description}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-xl font-bold">{formatPrice(product.priceInCents)}</p>
          <p
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              soldOut ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {soldOut ? 'Agotado' : `Disponibles: ${product.stock}`}
          </p>
        </div>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => onPay(product.id)}
          className="min-h-12 w-full rounded-xl bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-300"
        >
          Pay with credit card
        </button>
      </div>
    </article>
  );
}