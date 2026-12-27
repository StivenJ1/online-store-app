import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PayTransactionDto } from './pay-transaction.dto';

const valid = { cardToken: 't', installments: 1, acceptanceToken: 'a', personalDataToken: 'b' };

describe('PayTransactionDto', () => {
    it('accepts valid data', async () => {
        expect(await validate(plainToInstance(PayTransactionDto, valid))).toHaveLength(0);
    });

    it('rejects empty tokens and bad installments', async () => {
        const dto = plainToInstance(PayTransactionDto, {
            ...valid, cardToken: '', installments: 0,
        });
        const fields = (await validate(dto)).map((error) => error.property);
        expect(fields).toEqual(['cardToken', 'installments']);
    });
});