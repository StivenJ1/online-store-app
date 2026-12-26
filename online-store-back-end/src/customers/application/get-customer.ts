import { failValue, okValue, Result } from '../../shared/result';
import type { Customer, CustomerError } from '../domain/customer';
import type { CustomerRepository } from './customer.repository';

export class GetCustomer {
    constructor(private readonly repository: CustomerRepository) { }

    async execute(id: string): Promise<Result<Customer, CustomerError>> {
        try {
            const customer = await this.repository.findById(id);
            return customer ? okValue(customer) : failValue('CUSTOMER_NOT_FOUND');
        } catch {
            return failValue('CUSTOMERS_UNAVAILABLE');
        }
    }
}