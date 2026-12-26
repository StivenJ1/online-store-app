import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('products')
export class ProductOrmEntity {
    @PrimaryColumn('uuid') id: string;
    @Column() name: string;
    @Column('text') description: string;
    @Column({ name: 'image_url' }) imageUrl: string;
    @Column({ name: 'price_in_cents', type: 'int' }) priceInCents: number;
    @Column('int') stock: number;
}