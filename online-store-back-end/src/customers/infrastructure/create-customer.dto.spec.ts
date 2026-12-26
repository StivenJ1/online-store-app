import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

const valid = { fullName: ' Ana Perez ', email: ' ANA@Test.com ', phone: '3001234567' };

describe('CreateCustomerDto', () => {
    it('accepts and normalizes valid data', async () => {
        const dto = plainToInstance(CreateCustomerDto, valid);
        expect(await validate(dto)).toHaveLength(0);
        expect(dto.fullName).toBe('Ana Perez');
        expect(dto.email).toBe('ana@test.com');
    });

    it('rejects invalid data', async () => {
        const dto = plainToInstance(CreateCustomerDto, {
            fullName: 'A', email: 'x', phone: 'abc',
        });
        const fields = (await validate(dto)).map((error) => error.property);
        expect(fields).toEqual(['fullName', 'email', 'phone']);
    });

    it('rejects values that are not text', async () => {
        const dto = plainToInstance(CreateCustomerDto, { fullName: 1, email: 2, phone: 3 });
        expect(await validate(dto)).toHaveLength(3);
    });
});