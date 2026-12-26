import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateCustomer } from './application/create-customer';
import { CUSTOMER_REPOSITORY, type CustomerRepository } from './application/customer.repository';
import { GetCustomer } from './application/get-customer';
import { CustomerOrmEntity } from './infrastructure/customer.orm-entity';
import { CustomersController } from './infrastructure/customers.controller';
import { TypeOrmCustomerRepository } from './infrastructure/typeorm-customer.repository';

@Module({
    imports: [TypeOrmModule.forFeature([CustomerOrmEntity])],
    controllers: [CustomersController],
    providers: [
        { provide: CUSTOMER_REPOSITORY, useClass: TypeOrmCustomerRepository },
        {
            provide: CreateCustomer,
            inject: [CUSTOMER_REPOSITORY],
            useFactory: (repo: CustomerRepository) => new CreateCustomer(repo),
        },
        {
            provide: GetCustomer,
            inject: [CUSTOMER_REPOSITORY],
            useFactory: (repo: CustomerRepository) => new GetCustomer(repo),
        },
    ],
    exports: [CUSTOMER_REPOSITORY],
})
export class CustomersModule { }