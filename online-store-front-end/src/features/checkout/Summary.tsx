import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { apiGet } from '../../shared/api';
import Backdrop from '../../shared/Backdrop';
import { formatPrice } from '../../shared/formatPrice';
import { cancelCheckout } from './checkoutSlice';
import { payOrder } from './payOrder';

interface Fees {
  baseFeeInCents: number;
  deliveryFeeInCents: number;
}

export default function Summary() {
  const dispatch = useAppDispatch();
  const { details, productId, processing, error, transactionId } = useAppSelector(
    (state) => state.checkout,
  );
  const product = useAppSelector((state) =>
    state.products.items.find((item) => item.id === productId),
  );
  const [fees, setFees] = useState<Fees | null>(null);
  const [feesFailed, setFeesFailed] = useState(false);

  useEffect(() => {
    apiGet<Fees>('/fees').then(setFees).catch(() => setFeesFailed(true));
  }, []);

  if (!details || !product) return null;

  const rows = fees && [
    ['Producto', product.priceInCents],
    ['Tarifa base', fees.baseFeeInCents],
    ['Envío', fees.deliveryFeeInCents],
  ] as const;
  const total = rows?.reduce((sum, [, amount]) => sum + amount, 0);
  const message = feesFailed ? 'No pudimos calcular el total.' : error;

  return (
    <Backdrop title="Resumen del pago" back={<p className="font-semibold">{product.name}</p>}>
      {rows ? (
        <dl className="flex flex-col gap-2">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex justify-between">
              <dt>{label}</dt>
              <dd>{formatPrice(amount)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t pt-2 text-lg font-bold">
            <dt>Total</dt>
            <dd>{formatPrice(total!)}</dd>
          </div>
        </dl>
      ) : (
        !feesFailed && <p>Calculando…</p>
      )}

      <p className="mt-4 text-sm text-gray-600">
        {details.card.brand} •••• {details.card.lastFour} · {details.card.installments} cuota(s)
      </p>
      <p className="text-sm wrap-break-word text-gray-600">
        {details.delivery.address}, {details.delivery.city}
      </p>
      {message && <p role="alert" className="mt-2 text-sm text-red-600">{message}</p>}

      <button
        type="button"
        disabled={!fees || processing}
        onClick={() => dispatch(payOrder())}
        className="mt-4 min-h-11 w-full rounded-lg bg-indigo-600 font-medium text-white disabled:bg-gray-300"
      >
        {processing ? 'Procesando pago…' : 'Pagar'}
      </button>
      {!processing && !transactionId && (
        <button type="button" onClick={() => dispatch(cancelCheckout())} className="mt-2 min-h-11 w-full">
          Cancelar
        </button>
      )}
    </Backdrop>
  );
}