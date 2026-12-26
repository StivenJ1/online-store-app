import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GetProduct } from './application/get-product';
import { ListProducts } from './application/list-products';
import { PRODUCT_REPOSITORY, type ProductRepository } from './application/product.repository';
import { ProductOrmEntity } from './infrastructure/product.orm-entity';
import { ProductsController } from './infrastructure/products.controller';
import { TypeOrmProductRepository } from './infrastructure/typeorm-product.repository';

@Module({
    imports: [TypeOrmModule.forFeature([ProductOrmEntity])],
    controllers: [ProductsController],
    providers: [
        { provide: PRODUCT_REPOSITORY, useClass: TypeOrmProductRepository },
        {
            provide: ListProducts,
            inject: [PRODUCT_REPOSITORY],
            useFactory: (repo: ProductRepository) => new ListProducts(repo),
        },
        {
            provide: GetProduct,
            inject: [PRODUCT_REPOSITORY],
            useFactory: (repo: ProductRepository) => new GetProduct(repo),
        },
    ],
    exports: [PRODUCT_REPOSITORY],
})
export class ProductsModule { }