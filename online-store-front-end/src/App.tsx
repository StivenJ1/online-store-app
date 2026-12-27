import { useAppSelector } from './app/store';
import PaymentInfoModal from './features/checkout/paymentInfoModal';
import ProductsPage from './features/products/ProductsPage';

export default function App() {
  const step = useAppSelector((state) => state.checkout.step);

  return (
    <main className="mx-auto min-h-dvh max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Tienda</h1>
      <ProductsPage />
      {step === 'payment-info' && <PaymentInfoModal />}
    </main>
  );
}