import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('deliveries')
export class DeliveryOrmEntity {
    @PrimaryGeneratedColumn('uuid') id: string;
    @Column({ name: 'transaction_id', type: 'uuid' }) transactionId: string;
    @Column() address: string;
    @Column() city: string;
    @Column() region: string;
    @Column({ type: 'varchar', nullable: true }) notes?: string;
    @Column({ type: 'varchar', default: 'PENDING' }) status?: string;
}