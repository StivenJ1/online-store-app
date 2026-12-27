import {
    Body, ConflictException, Controller, Get, HttpCode, NotFoundException, Param,
    ParseUUIDPipe, Post, ServiceUnavailableException, UnprocessableEntityException,
} from '@nestjs/common';
import { Result } from '../../shared/result';
import { PayError, PayTransaction } from '../application/pay-transaction';
import { SyncTransaction } from '../application/sync-transaction';
import type { TransactionError } from '../domain/transaction';
import { PayTransactionDto } from './pay-transaction.dto';

const EXCEPTIONS = {
    TRANSACTION_NOT_FOUND: NotFoundException,
    ALREADY_PROCESSED: ConflictException,
    PAYMENT_REJECTED: UnprocessableEntityException,
    PAYMENT_UNAVAILABLE: ServiceUnavailableException,
};

@Controller('v1/transactions')
export class PayController {
    constructor(
        private readonly payTransaction: PayTransaction,
        private readonly syncTransaction: SyncTransaction,
    ) { }

    @Post(':id/pay')
    @HttpCode(200)
    async pay(@Param('id', ParseUUIDPipe) id: string, @Body() body: PayTransactionDto) {
        return this.unwrap(await this.payTransaction.execute(id, { ...body }));
    }

    @Get(':id/status')
    async status(@Param('id', ParseUUIDPipe) id: string) {
        return this.unwrap(await this.syncTransaction.execute(id));
    }

    private unwrap<T>(result: Result<T, PayError | TransactionError>): T {
        if (result.ok) return result.value;
        const Exception =
            EXCEPTIONS[result.error as PayError] ?? ServiceUnavailableException;
        throw new Exception(result.error);
    }
}