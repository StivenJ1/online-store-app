import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CUSTOMER_REPOSITORY, type CustomerRepository } from '../customers/application/customer.repository';
import { CustomersModule } from '../customers/customers.module';
import { PRODUCT_REPOSITORY, type ProductRepository } from '../products/application/product.repository';
import { ProductsModule } from '../products/products.module';
import { CreateTransaction } from './application/create-transaction';
import { GetTransaction } from './application/get-transaction';
import { TRANSACTION_REPOSITORY, type TransactionRepository } from './application/transaction.repository';
import { DeliveryOrmEntity } from './infrastructure/delivery.orm-entity';
import { TransactionOrmEntity } from './infrastructure/transaction.orm-entity';
import { TransactionsController } from './infrastructure/transactions.controller';
import { TypeOrmTransactionRepository } from './infrastructure/typeorm-transaction.repository';
import { FeesController } from './infrastructure/fees.controller';
import { PaymentsController } from './infrastructure/payments.controller';
import { PAYMENT_GATEWAY } from './application/payment-gateway';
import { HttpPaymentGateway } from './infrastructure/http-payment-gateway';

@Module({
    imports: [
        TypeOrmModule.forFeature([TransactionOrmEntity, DeliveryOrmEntity]),
        ProductsModule,
        CustomersModule,
    ],
    controllers: [TransactionsController, FeesController, PaymentsController],
    providers: [
        { provide: PAYMENT_GATEWAY, useClass: HttpPaymentGateway },
        { provide: TRANSACTION_REPOSITORY, useClass: TypeOrmTransactionRepository },
        {
            provide: CreateTransaction,
            inject: [TRANSACTION_REPOSITORY, PRODUCT_REPOSITORY, CUSTOMER_REPOSITORY, ConfigService],
            useFactory: (
                transactions: TransactionRepository,
                products: ProductRepository,
                customers: CustomerRepository,
                config: ConfigService,
            ) =>
                new CreateTransaction(transactions, products, customers, {
                    baseFeeInCents: config.getOrThrow<number>('BASE_FEE_IN_CENTS'),
                    deliveryFeeInCents: config.getOrThrow<number>('DELIVERY_FEE_IN_CENTS'),
                }),
        },
        {
            provide: GetTransaction,
            inject: [TRANSACTION_REPOSITORY],
            useFactory: (transactions: TransactionRepository) => new GetTransaction(transactions),
        },
    ],
})
export class TransactionsModule { }