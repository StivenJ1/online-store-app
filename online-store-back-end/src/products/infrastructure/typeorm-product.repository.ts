import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ProductRepository } from '../application/product.repository';
import { ProductOrmEntity } from './product.orm-entity';

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
    constructor(
        @InjectRepository(ProductOrmEntity)
        private readonly repository: Repository<ProductOrmEntity>,
    ) { }

    findAll() {
        return this.repository.find({ order: { name: 'ASC' } });
    }

    findById(id: string) {
        return this.repository.findOneBy({ id });
    }
}