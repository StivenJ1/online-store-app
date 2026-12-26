import { Controller, Get, NotFoundException, Param, ParseUUIDPipe, ServiceUnavailableException, } from '@nestjs/common';
import { GetProduct } from '../application/get-product';
import { ListProducts } from '../application/list-products';
import { Result } from '../../shared/result';
import { ProductError } from '../domain/product';

@Controller('v1/products')
export class ProductsController {
    constructor(
        private readonly listProducts: ListProducts,
        private readonly getProduct: GetProduct,
    ) { }

    @Get()
    async findAll() {
        return this.unwrap(await this.listProducts.execute());
    }

    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.unwrap(await this.getProduct.execute(id));
    }

    private unwrap<T>(result: Result<T, ProductError>): T {
        if (result.ok) return result.value;
        if (result.error === 'PRODUCT_NOT_FOUND') {
            throw new NotFoundException(result.error);
        }
        throw new ServiceUnavailableException(result.error);
    }
}