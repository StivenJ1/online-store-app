import type { Customer, NewCustomer } from '../domain/customer';

export const CUSTOMER_REPOSITORY = Symbol('CUSTOMER_REPOSITORY');

export interface CustomerRepository {
    save(customer: NewCustomer): Promise<Customer>;
    findById(id: string): Promise<Customer | null>;
}