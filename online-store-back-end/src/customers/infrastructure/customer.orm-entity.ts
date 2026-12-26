import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('customers')
export class CustomerOrmEntity {
    @PrimaryGeneratedColumn('uuid') id: string;
    @Column({ name: 'full_name' }) fullName: string;
    @Column() email: string;
    @Column() phone: string;
}