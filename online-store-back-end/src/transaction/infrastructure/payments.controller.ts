import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { PAYMENT_GATEWAY, type PaymentGateway } from '../application/payment-gateway';

@Controller('payments')
export class PaymentsController {
    constructor(@Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway) { }

    @Get('acceptance')
    async acceptance() {
        try {
            return await this.gateway.getAcceptanceTokens();
        } catch {
            throw new ServiceUnavailableException('GATEWAY_UNAVAILABLE');
        }
    }
}