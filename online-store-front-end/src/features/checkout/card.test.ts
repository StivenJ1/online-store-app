import { detectBrand, formatCardNumber, isValidExpiry, isValidNumber } from './card';

describe('card utilities', () => {
    it('detects the brand', () => {
        expect(detectBrand('4242')).toBe('VISA');
        expect(detectBrand('5555')).toBe('Mastercard');
        expect(detectBrand('2221')).toBe('Mastercard');
        expect(detectBrand('3782')).toBeNull();
    });

    it('formats the number in groups of four', () => {
        expect(formatCardNumber('4242abc4242424242')).toBe('4242 4242 4242 42');
    });

    it('validates length and checksum', () => {
        expect(isValidNumber('4242 4242 4242 4242')).toBe(true);
        expect(isValidNumber('5555 5555 5555 4444')).toBe(true);
        expect(isValidNumber('4242 4242 4242 4241')).toBe(false);
        expect(isValidNumber('3782 822463 10005')).toBe(false);
    });

    it('rejects expired or badly written dates', () => {
        const now = new Date(2026, 11, 26);
        expect(isValidExpiry('12/26', now)).toBe(true);
        expect(isValidExpiry('11/26', now)).toBe(false);
        expect(isValidExpiry('13/30', now)).toBe(false);
    });
});