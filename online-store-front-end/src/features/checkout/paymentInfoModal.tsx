import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/store';
import TextField from '../../shared/TextField';
import { detectBrand, formatCardNumber, onlyDigits } from './card';
import { cancelCheckout, saveDetails, saveDraft } from './checkoutSlice';
import { emptyForm, validateForm, type FormErrors, type FormValues } from './form';
import { getAcceptance, tokenizeCard, type AcceptanceTokens } from './payment';
import Modal from '../../shared/modal';
import BrandIcon from './IconCard';

const formatExpiry = (value: string) =>
  onlyDigits(value).slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2');

const formatters: Partial<Record<keyof FormValues, (value: string) => string>> = {
  number: formatCardNumber,
  expiry: formatExpiry,
  cvc: (value) => onlyDigits(value).slice(0, 3),
};

export default function PaymentInfoModal() {
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => state.checkout.draft);
  const [values, setValues] = useState(() => ({ ...emptyForm, ...draft }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [acceptance, setAcceptance] = useState<AcceptanceTokens | null>(null);
  const [accepted, setAccepted] = useState({ terms: false, personalData: false });
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const close = useCallback(() => dispatch(cancelCheckout()), [dispatch]);

  useEffect(() => {
    getAcceptance()
      .then(setAcceptance)
      .catch(() => setMessage('No pudimos conectar con la pasarela. Intenta más tarde.'));
  }, []);

  const { fullName, email, phone, address, city, region } = values;
  useEffect(() => {
    dispatch(saveDraft({ fullName, email, phone, address, city, region }));
  }, [dispatch, fullName, email, phone, address, city, region]);

  const field = (name: keyof FormValues, label: string) => ({
    name,
    label,
    value: values[name],
    error: errors[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const value = formatters[name]?.(event.target.value) ?? event.target.value;
      setValues((current) => ({ ...current, [name]: value }));
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validateForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0 || !acceptance) return;

    setSending(true);
    setMessage('');
    try {
      const token = await tokenizeCard(values);
      dispatch(
        saveDetails({
          customer: {
            fullName: values.fullName.trim(),
            email: values.email.trim(),
            phone: onlyDigits(values.phone),
          },
          delivery: {
            address: values.address.trim(),
            city: values.city.trim(),
            region: values.region.trim(),
          },
          card: {
            token,
            brand: detectBrand(values.number)!,
            lastFour: onlyDigits(values.number).slice(-4),
            installments: Number(values.installments),
          },
          acceptance: {
            acceptanceToken: acceptance.terms.token,
            personalDataToken: acceptance.personalData.token,
          },
        }),
      );
    } catch {
      setMessage('No pudimos validar la tarjeta. Revisa los datos.');
      setSending(false);
    }
  };

  const consent = (key: keyof typeof accepted, text: string) => (
    <label className="flex items-start gap-2 text-sm">
      <input
        type="checkbox"
        className="mt-1 size-4"
        checked={accepted[key]}
        onChange={(event) => setAccepted({ ...accepted, [key]: event.target.checked })}
      />
      <span>
        Acepto{' '}
        <a href={acceptance?.[key].permalink} target="_blank" rel="noreferrer" className="underline">
          {text}
        </a>
      </span>
    </label>
  );


  return (
    <Modal title="Pago y entrega" onClose={close}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <TextField
          {...field('number', 'Número de tarjeta')}
          inputMode="numeric"
          autoComplete="cc-number"
          suffix={<BrandIcon brand={detectBrand(values.number)} />}
        />
        <TextField {...field('holder', 'Nombre en la tarjeta')} autoComplete="cc-name" />
        <div className="grid grid-cols-2 gap-3">
          <TextField {...field('expiry', 'Vence (MM/AA)')} inputMode="numeric" autoComplete="cc-exp" />
          <TextField {...field('cvc', 'CVC')} type="password" inputMode="numeric" autoComplete="cc-csc" />
        </div>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Cuotas
          <select
            value={values.installments}
            onChange={(event) => setValues({ ...values, installments: event.target.value })}
            className="min-h-11 rounded-lg border border-gray-300 px-3 text-base"
          >
            {[1, 3, 6, 12].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>

        <h3 className="mt-2 font-semibold">Datos de entrega</h3>
        <TextField {...field('fullName', 'Nombre completo')} autoComplete="name" />
        <TextField {...field('email', 'Correo')} type="email" autoComplete="email" />
        <TextField {...field('phone', 'Teléfono')} type="tel" autoComplete="tel" />
        <TextField {...field('address', 'Dirección')} autoComplete="street-address" />
        <div className="grid grid-cols-2 gap-3">
          <TextField {...field('city', 'Ciudad')} />
          <TextField {...field('region', 'Departamento')} />
        </div>

        {consent('terms', 'los términos y condiciones')}
        {consent('personalData', 'el tratamiento de mis datos')}
        {message && <p role="alert" className="text-sm text-red-600">{message}</p>}

        <button
          type="submit"
          disabled={sending || !acceptance || !accepted.terms || !accepted.personalData}
          className="min-h-11 rounded-lg bg-indigo-600 font-medium text-white disabled:bg-gray-300"
        >
          {sending ? 'Validando…' : 'Continuar'}
        </button>
      </form>
    </Modal>
  );
}