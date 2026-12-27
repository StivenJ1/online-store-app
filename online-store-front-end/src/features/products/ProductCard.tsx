import { formatPrice } from "../../shared/formatPrice";
import type { Product } from "./products.interface";


interface Props {
  product: Product;
  onPay: (productId: string) => void;
}

export default function ProductCard({ product, onPay }: Props) {
  const soldOut = product.stock === 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <img
        src={product.imageUrl}
        alt={product.name}
        width={600}
        height={450}
        loading="lazy"
        className="aspect-[4/3] w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="text-lg font-semibold">{product.name}</h2>
        <p className="text-sm text-gray-600">{product.description}</p>
        <p className="mt-auto text-xl font-bold">{formatPrice(product.priceInCents)}</p>
        <p className="text-sm text-gray-500">
          {soldOut ? 'Agotado' : `Disponibles: ${product.stock}`}
        </p>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => onPay(product.id)}
          className="min-h-11 rounded-lg bg-indigo-600 px-4 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-gray-300"
        >
          Pay with credit card
        </button>
      </div>
    </article>
  );
}