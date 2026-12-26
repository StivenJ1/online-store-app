import { ServiceUnavailableException } from '@nestjs/common';
import { PaymentsController } from './payments.controller';

describe('PaymentsController', () => {
    const gateway = {
        getAcceptanceTokens: jest.fn(), createCardPayment: jest.fn(), getPayment: jest.fn(),
    };
    const controller = new PaymentsController(gateway);

    beforeEach(() => jest.resetAllMocks());

    it('returns the tokens', async () => {
        gateway.getAcceptanceTokens.mockResolvedValue({ terms: {} });
        await expect(controller.acceptance()).resolves.toEqual({ terms: {} });
    });

    it('responds 503 when the gateway fails', async () => {
        gateway.getAcceptanceTokens.mockRejectedValue(new Error('down'));
        await expect(controller.acceptance()).rejects.toThrow(ServiceUnavailableException);
    });
});