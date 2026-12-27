import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './app/store';
import { payOrder } from './features/checkout/payOrder';
import Result from './features/checkout/Result';
import Summary from './features/checkout/Summary';
import ProductsPage from './features/products/ProductsPage';
import Header from './shared/header';
import PaymentInfoModal from './features/checkout/paymentInfoModal';

export default function App() {
  const dispatch = useAppDispatch();
  const { step, transactionId } = useAppSelector((state) => state.checkout);
  useEffect(() => {
    if (step === 'summary' && transactionId) dispatch(payOrder());
  }, []);

  return (
    <div className="min-h-dvh">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <h2 className="mb-4 text-xl font-bold">Productos disponibles</h2>
        <ProductsPage />
      </main>
      {step === 'payment-info' && <PaymentInfoModal />}
      {step === 'summary' && <Summary />}
      {step === 'result' && <Result />}
    </div>
  );
}