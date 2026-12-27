import type { CheckoutDetails } from '../src/features/checkout/checkoutSlice';

export const details: CheckoutDetails = {
    customer: { fullName: 'Ana Perez', email: 'ana@test.com', phone: '3001234567' },
    delivery: { address: 'Calle 1 # 2-3', city: 'Bogota', region: 'Cundinamarca' },
    card: { token: 'tok', brand: 'VISA', lastFour: '4242', installments: 1 },
    acceptance: { acceptanceToken: 'a', personalDataToken: 'b' },
};

export const product = {
    id: 'p1', name: 'Mouse', description: 'd', imageUrl: 'x', priceInCents: 1000000, stock: 5,
};