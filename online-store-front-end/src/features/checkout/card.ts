export type CardBrand = 'VISA' | 'Mastercard' | null;

export const onlyDigits = (value: string) => value.replace(/\D/g, '');

export const formatCardNumber = (value: string) =>
    onlyDigits(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export const detectBrand = (number: string): CardBrand => {
    const digits = onlyDigits(number);
    if (digits.startsWith('4')) return 'VISA';
    if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return 'Mastercard';
    return null;
};

export const passesLuhn = (number: string) => {
    const sum = [...onlyDigits(number)].reverse().reduce((total, char, index) => {
        const digit = Number(char) * (index % 2 === 1 ? 2 : 1);
        return total + (digit > 9 ? digit - 9 : digit);
    }, 0);
    return sum % 10 === 0;
};

export const isValidNumber = (number: string) => {
    const length = onlyDigits(number).length;
    const brand = detectBrand(number);
    const validLength =
        brand === 'VISA' ? [13, 16, 19].includes(length) : brand === 'Mastercard' && length === 16;
    return validLength && passesLuhn(number);
};

export const isValidExpiry = (expiry: string, now = new Date()) => {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry);
    if (!match) return false;
    return new Date(2000 + Number(match[2]), Number(match[1])) > now;
};