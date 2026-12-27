import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import type { GetDelivery } from '../application/get-delivery';
import { DeliveriesController } from './deliveries.controller';

describe('DeliveriesController', () => {
    const useCase = { execute: jest.fn() };
    const controller = new DeliveriesController(useCase as unknown as GetDelivery);

    beforeEach(() => jest.resetAllMocks());

    it('returns the delivery', async () => {
        useCase.execute.mockResolvedValue({ ok: true, value: { id: 'd1' } });
        await expect(controller.findByTransaction('t1')).resolves.toEqual({ id: 'd1' });
    });

    it('responds 404 when not found', async () => {
        useCase.execute.mockResolvedValue({ ok: false, error: 'DELIVERY_NOT_FOUND' });
        await expect(controller.findByTransaction('t1')).rejects.toThrow(NotFoundException);
    });

    it('responds 503 when unavailable', async () => {
        useCase.execute.mockResolvedValue({ ok: false, error: 'DELIVERIES_UNAVAILABLE' });
        await expect(controller.findByTransaction('t1')).rejects.toThrow(
            ServiceUnavailableException,
        );
    });
});