import { Controller, Get, NotFoundException, Param, ParseUUIDPipe, ServiceUnavailableException } from '@nestjs/common';
import { GetDelivery } from '../application/get-delivery';

@Controller('v1/deliveries')
export class DeliveriesController {
    constructor(private readonly getDelivery: GetDelivery) { }

    @Get('transaction/:transactionId')
    async findByTransaction(@Param('transactionId', ParseUUIDPipe) transactionId: string) {
        const result = await this.getDelivery.execute(transactionId);
        if (result.ok) return result.value;
        if (result.error === 'DELIVERY_NOT_FOUND') {
            throw new NotFoundException(result.error);
        }
        throw new ServiceUnavailableException(result.error);
    }
}