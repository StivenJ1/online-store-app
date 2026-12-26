export interface Product {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    priceInCents: number;
    stock: number;
}

export type ProductError = 'PRODUCT_NOT_FOUND' | 'PRODUCTS_UNAVAILABLE';