import { Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Post, ServiceUnavailableException } from '@nestjs/common';
import { Result } from '../../shared/result';
import { CreateCustomer } from '../application/create-customer';
import { GetCustomer } from '../application/get-customer';
import type { CustomerError } from '../domain/customer';
import { CreateCustomerDto } from './create-customer.dto';

@Controller('v1/customers')
export class CustomersController {
    constructor(
        private readonly createCustomer: CreateCustomer,
        private readonly getCustomer: GetCustomer,
    ) { }

    @Post()
    async create(@Body() body: CreateCustomerDto) {
        return this.unwrap(await this.createCustomer.execute({ ...body }));
    }

    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        const customer = this.unwrap(await this.getCustomer.execute(id));
        return {
            ...customer,
            email: customer.email.replace(/^(.).*(@.*)$/, '$1***$2'),
            phone: `***${customer.phone.slice(-4)}`,
        };
    }

    private unwrap<T>(result: Result<T, CustomerError>): T {
        if (result.ok) return result.value;
        if (result.error === 'CUSTOMER_NOT_FOUND') {
            throw new NotFoundException(result.error);
        }
        throw new ServiceUnavailableException(result.error);
    }
}