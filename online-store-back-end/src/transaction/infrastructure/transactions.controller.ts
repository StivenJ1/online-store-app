import {
    Body, ConflictException, Controller, Get, NotFoundException, Param,
    ParseUUIDPipe, Post, ServiceUnavailableException,
} from '@nestjs/common';
import { Result } from '../../shared/result';
import { CreateTransaction } from '../application/create-transaction';
import { GetTransaction } from '../application/get-transaction';
import type { TransactionError } from '../domain/transaction';
import { CreateTransactionDto } from './create-transaction.dto';

const EXCEPTIONS = {
    PRODUCT_NOT_FOUND: NotFoundException,
    CUSTOMER_NOT_FOUND: NotFoundException,
    TRANSACTION_NOT_FOUND: NotFoundException,
    OUT_OF_STOCK: ConflictException,
    IDEMPOTENCY_CONFLICT: ConflictException,
    TRANSACTIONS_UNAVAILABLE: ServiceUnavailableException,
};

@Controller('v1/transactions')
export class TransactionsController {
    constructor(
        private readonly createTransaction: CreateTransaction,
        private readonly getTransaction: GetTransaction,
    ) { }

    @Post()
    async create(@Body() body: CreateTransactionDto) {
        return this.unwrap(await this.createTransaction.execute(body));
    }

    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.unwrap(await this.getTransaction.execute(id));
    }

    private unwrap<T>(result: Result<T, TransactionError>): T {
        if (result.ok) return result.value;
        throw new EXCEPTIONS[result.error](result.error);
    }
}