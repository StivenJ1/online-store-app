import type { Repository } from 'typeorm';
import { TypeOrmDeliveryRepository } from './typeorm-delivery.repository';
import { DeliveryOrmEntity } from '../../transaction/infrastructure/delivery.orm-entity';

describe('TypeOrmDeliveryRepository', () => {
    it('searches by transaction without the street address', async () => {
        const orm = { findOne: jest.fn().mockResolvedValue(null) };
        const repository = new TypeOrmDeliveryRepository(
            orm as unknown as Repository<DeliveryOrmEntity>,
        );

        await expect(repository.findByTransactionId('t1')).resolves.toBeNull();

        const [options] = orm.findOne.mock.calls[0];
        expect(options.where).toEqual({ transactionId: 't1' });
        expect(options.select).not.toHaveProperty('address');
    });
});