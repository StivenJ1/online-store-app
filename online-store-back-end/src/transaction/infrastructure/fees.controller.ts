import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('fees')
export class FeesController {
    constructor(private readonly config: ConfigService) { }

    @Get()
    find() {
        return {
            baseFeeInCents: this.config.getOrThrow<number>('BASE_FEE_IN_CENTS'),
            deliveryFeeInCents: this.config.getOrThrow<number>('DELIVERY_FEE_IN_CENTS'),
        };
    }
}