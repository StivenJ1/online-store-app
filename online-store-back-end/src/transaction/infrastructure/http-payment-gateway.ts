import { createHash } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CardPayment, GatewayPayment, PaymentGateway, PaymentRejectedError } from '../application/payment-gateway';

interface Presigned {
    acceptance_token: string;
    permalink: string;
}

interface Merchant {
    presigned_acceptance: Presigned;
    presigned_personal_data_auth: Presigned;
}

const CURRENCY = 'COP';
const TIMEOUT_IN_MS = 10_000;

@Injectable()
export class HttpPaymentGateway implements PaymentGateway {
    constructor(private readonly config: ConfigService) { }

    async getAcceptanceTokens() {
        const publicKey = this.env('PAYMENT_PUBLIC_KEY');
        const merchant = await this.request<Merchant>(`/merchants/${publicKey}`);
        const map = (p: Presigned) => ({ token: p.acceptance_token, permalink: p.permalink });
        return {
            terms: map(merchant.presigned_acceptance),
            personalData: map(merchant.presigned_personal_data_auth),
        };
    }

    async createCardPayment(payment: CardPayment) {
        const data = await this.request<GatewayPayment>('/transactions', {
            method: 'POST',
            headers: this.privateHeaders(),
            body: JSON.stringify({
                amount_in_cents: payment.amountInCents,
                currency: CURRENCY,
                customer_email: payment.customerEmail,
                reference: payment.reference,
                signature: this.sign(payment),
                acceptance_token: payment.acceptanceToken,
                accept_personal_auth: payment.personalDataToken,
                payment_method: {
                    type: 'CARD',
                    token: payment.cardToken,
                    installments: payment.installments,
                },
            }),
        });
        return { id: data.id, status: data.status };
    }

    async getPayment(id: string) {
        const data = await this.request<GatewayPayment>(
            `/transactions/${encodeURIComponent(id)}`,
            { headers: this.privateHeaders() },
        );
        return { id: data.id, status: data.status };
    }

    private sign({ reference, amountInCents }: CardPayment) {
        const secret = this.env('PAYMENT_INTEGRITY_SECRET');
        return createHash('sha256')
            .update(`${reference}${amountInCents}${CURRENCY}${secret}`)
            .digest('hex');
    }

    private privateHeaders() {
        return {
            Authorization: `Bearer ${this.env('PAYMENT_PRIVATE_KEY')}`,
            'Content-Type': 'application/json',
        };
    }

    private env(name: string) {
        return this.config.getOrThrow<string>(name);
    }

    private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
        const response = await fetch(`${this.env('PAYMENT_API_URL')}${path}`, {
            ...init,
            signal: AbortSignal.timeout(TIMEOUT_IN_MS),
        });
        if (!response.ok) {
            const message = `Payment gateway responded ${response.status}`;
            new Logger('PaymentGateway').warn(`${message}: ${await response.text()}`);
            const rejected =
                response.status >= 400 && response.status < 500 && response.status !== 408;
            throw rejected ? new PaymentRejectedError(message) : new Error(message);
        }
        const body = (await response.json()) as { data: T };
        return body.data;
    }
}