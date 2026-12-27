import { isValidExpiry, isValidNumber, onlyDigits } from './card';

export const emptyForm = {
    number: '', holder: '', expiry: '', cvc: '', installments: '1',
    fullName: '', email: '', phone: '',
    address: '', city: '', region: '',
};

export type FormValues = typeof emptyForm;
export type FormErrors = Partial<Record<keyof FormValues, string>>;

export const validateForm = (values: FormValues): FormErrors => {
    const rules: [keyof FormValues, boolean, string][] = [
        ['number', isValidNumber(values.number), 'Ingresa una tarjeta VISA o Mastercard válida'],
        ['holder', values.holder.trim().length >= 5, 'Escribe el nombre como aparece en la tarjeta'],
        ['expiry', isValidExpiry(values.expiry), 'Fecha inválida o vencida (MM/AA)'],
        ['cvc', /^\d{3}$/.test(values.cvc), 'El CVC tiene 3 dígitos'],
        ['fullName', values.fullName.trim().length >= 3, 'Escribe tu nombre'],
        ['email', /^\S+@\S+\.\S+$/.test(values.email.trim()), 'Correo inválido'],
        ['phone', /^\+?\d{7,15}$/.test(onlyDigits(values.phone)), 'Teléfono inválido'],
        ['address', values.address.trim().length >= 5, 'Escribe la dirección'],
        ['city', values.city.trim().length >= 2, 'Escribe la ciudad'],
        ['region', values.region.trim().length >= 2, 'Escribe el departamento'],
    ];
    return Object.fromEntries(
        rules.filter(([, valid]) => !valid).map(([field, , message]) => [field, message]),
    );
};