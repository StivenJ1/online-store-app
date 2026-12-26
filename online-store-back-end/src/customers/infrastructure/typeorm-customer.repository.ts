import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { CustomerRepository } from '../application/customer.repository';
import type { NewCustomer } from '../domain/customer';
import { CustomerOrmEntity } from './customer.orm-entity';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
    constructor(
        @InjectRepository(CustomerOrmEntity)
        private readonly repository: Repository<CustomerOrmEntity>,
    ) { }

    async save(customer: NewCustomer) {
        await this.repository.upsert({ ...customer }, ['email']); // crea o actualiza
        return this.repository.findOneByOrFail({ email: customer.email });
    }

    findById(id: string) {
        return this.repository.findOneBy({ id });
    }
}