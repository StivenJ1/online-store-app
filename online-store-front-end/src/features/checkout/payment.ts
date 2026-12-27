import { PAYMENT_API_URL, PAYMENT_PUBLIC_KEY } from '../../config/env';
import { apiGet } from '../../shared/api';
import { onlyDigits } from './card';
import type { FormValues } from './form';

interface Acceptance {
    token: string;
    permalink: string;
}

export interface AcceptanceTokens {
    terms: Acceptance;
    personalData: Acceptance;
}

export const getAcceptance = () => apiGet<AcceptanceTokens>('/payments/acceptance');

export async function tokenizeCard(card: FormValues): Promise<string> {
    const [month, year] = card.expiry.split('/');
    const response = await fetch(`${PAYMENT_API_URL}/tokens/cards`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${PAYMENT_PUBLIC_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            number: onlyDigits(card.number),
            cvc: card.cvc,
            exp_month: month,
            exp_year: year,
            card_holder: card.holder.trim(),
        }),
    });
    if (!response.ok) throw new Error(`Tokenization failed: ${response.status}`);
    const body = (await response.json()) as { data: { id: string } };
    return body.data.id;
}