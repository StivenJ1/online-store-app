import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTransactionDto } from './create-transaction.dto';

const uuid = '7f1c2b9a-1111-4222-8333-444455556666';
const valid = {
    idempotencyKey: uuid, productId: uuid, customerId: uuid, quantity: 1,
    delivery: { address: 'Calle 1 # 2-3', city: 'Bogota', region: 'Cundinamarca' },
};

const invalidFields = async (body: object) =>
    (await validate(plainToInstance(CreateTransactionDto, body))).map((e) => e.property);

describe('CreateTransactionDto', () => {
    it('accepts valid data', async () => {
        await expect(invalidFields(valid)).resolves.toEqual([]);
    });

    it('rejects a bad quantity and a missing delivery', async () => {
        const body = { ...valid, quantity: 0, delivery: undefined };
        await expect(invalidFields(body)).resolves.toEqual(['quantity', 'delivery']);
    });

    it('validates the delivery fields', async () => {
        const body = { ...valid, delivery: { address: 'x', city: '', region: '' } };
        await expect(invalidFields(body)).resolves.toEqual(['delivery']);
    });
});