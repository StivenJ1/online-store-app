import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { fetchProducts } from '../products/productsSlice';
import { cancelCheckout, paymentFinished, type PaymentStatus } from './checkoutSlice';
import { waitForResult } from './payOrder';
import Modal from '../../shared/modal';

const MESSAGES: Record<PaymentStatus, string> = {
  APPROVED: '¡Pago aprobado! Tu pedido será enviado.',
  DECLINED: 'El pago fue rechazado.',
  VOIDED: 'El pago fue anulado.',
  ERROR: 'No se pudo procesar el pago.',
  PENDING: 'Tu pago sigue en proceso. No vuelvas a pagar.',
};

export default function Result() {
  const dispatch = useAppDispatch();
  const { result, transactionId } = useAppSelector((state) => state.checkout);
  const [checking, setChecking] = useState(false);

  const goBack = () => {
    dispatch(cancelCheckout());
    dispatch(fetchProducts());
  };

  const checkAgain = async () => {
    setChecking(true);
    dispatch(paymentFinished(await waitForResult(transactionId!, 1, 0)));
    setChecking(false);
  };

  if (!result) return null;

  return (
    <Modal title="Resultado" onClose={goBack}>
      <p role="status" className="mb-4">{MESSAGES[result]}</p>
      {result === 'PENDING' && (
        <button type="button" disabled={checking} onClick={checkAgain} className="mb-2 min-h-11 w-full">
          Consultar de nuevo
        </button>
      )}
      <button type="button" onClick={goBack} className="min-h-11 w-full rounded-lg bg-indigo-600 font-medium text-white">
        Volver a la tienda
      </button>
    </Modal>
  );
}