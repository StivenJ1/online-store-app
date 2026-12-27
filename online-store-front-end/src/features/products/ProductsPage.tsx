import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { fetchProducts } from './productsSlice';
import ProductCard from './ProductCard';
import { startCheckout } from '../checkout/checkoutSlice';

export default function ProductsPage() {
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  if (status === 'failed') {
    return <p role="alert">No pudimos cargar los productos.</p>;
  }
  if (status !== 'ready') return <p>Cargando…</p>;

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onPay={(id) => dispatch(startCheckout(id))} />
        </li>
      ))}
    </ul>
  );
}