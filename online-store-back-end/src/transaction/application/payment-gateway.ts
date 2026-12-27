import type { Transaction } from '../domain/transaction';

export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');

export interface Acceptance {
    token: string;
    permalink: string;
}

export interface AcceptanceTokens {
    terms: Acceptance;
    personalData: Acceptance;
}

export interface CardPayment {
    reference: string;
    amountInCents: number;
    customerEmail: string;
    cardToken: string;
    installments: number;
    acceptanceToken: string;
    personalDataToken: string;
}

export interface GatewayPayment {
    id: string;
    status: Transaction['status'];
}

export class PaymentRejectedError extends Error { }

export interface PaymentGateway {
    getAcceptanceTokens(): Promise<AcceptanceTokens>;
    createCardPayment(payment: CardPayment): Promise<GatewayPayment>;
    getPayment(id: string): Promise<GatewayPayment>;
}