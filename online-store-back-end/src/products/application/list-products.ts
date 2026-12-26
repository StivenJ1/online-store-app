import { failValue, okValue, Result } from "../../share/result";
import { Product, ProductError } from "../domain/products";
import { ProductRepository } from "./product.repository";

export class ListProducts {
    constructor(private readonly repository: ProductRepository) { }

    async execute(): Promise<Result<Product[], ProductError>> {
        try {
            return okValue(await this.repository.findAll());
        } catch {
            return failValue('PRODUCTS_UNAVAILABLE');
        }
    }
}