import type { ConfigService } from '@nestjs/config';
import { FeesController } from './fees.controller';

describe('FeesController', () => {
    it('returns the configured fees', () => {
        const values: Record<string, number> = {
            BASE_FEE_IN_CENTS: 100,
            DELIVERY_FEE_IN_CENTS: 200,
        };
        const config = { getOrThrow: (key: string) => values[key] };
        const controller = new FeesController(config as unknown as ConfigService);
        expect(controller.find()).toEqual({ baseFeeInCents: 100, deliveryFeeInCents: 200 });
    });
});