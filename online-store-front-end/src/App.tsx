import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './app/store';
import { fetchProducts } from './features/products/productsSlice';

export default function App() {
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <main className="mx-auto min-h-dvh max-w-md p-4">
      <h1 className="mb-4 text-2xl font-bold">Tienda</h1>
      {status === 'loading' && <p>Cargando…</p>}
      {status === 'failed' && <p role="alert">No pudimos cargar los productos.</p>}
      <ul className="flex flex-col gap-3">
        {items.map((product) => (
          <li key={product.id} className="rounded-lg border border-gray-200 p-4">
            <h2 className="font-semibold">{product.name}</h2>
            <p className="text-sm text-gray-600">Disponibles: {product.stock}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}