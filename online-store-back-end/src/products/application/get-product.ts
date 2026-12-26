import { andThen, failValue, okValue, Result } from '../../share/result';
import { Product, ProductError } from '../domain/products';
import type { ProductRepository } from './product.repository';

export class GetProduct {
    constructor(private readonly repository: ProductRepository) { }

    async execute(id: string): Promise<Result<Product, ProductError>> {
        return andThen(await this.find(id), (product) =>
            product ? okValue(product) : failValue('PRODUCT_NOT_FOUND' as const),
        );
    }

    private async find(id: string): Promise<Result<Product | null, ProductError>> {
        try {
            return okValue(await this.repository.findById(id));
        } catch {
            return failValue('PRODUCTS_UNAVAILABLE');
        }
    }
}