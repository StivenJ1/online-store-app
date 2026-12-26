import { failValue, okValue, Result } from '../../shared/result';
import type { Customer, CustomerError, NewCustomer } from '../domain/customer';
import type { CustomerRepository } from './customer.repository';

export class CreateCustomer {
    constructor(private readonly repository: CustomerRepository) { }

    async execute(data: NewCustomer): Promise<Result<Customer, CustomerError>> {
        try {
            return okValue(await this.repository.save(data));
        } catch {
            return failValue('CUSTOMERS_UNAVAILABLE');
        }
    }
}