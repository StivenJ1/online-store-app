import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Transaction } from '../domain/transaction';

@Entity('transactions')
export class TransactionOrmEntity {
    @PrimaryGeneratedColumn('uuid') id: string;
    @Column() reference: string;
    @Column({ name: 'idempotency_key', type: 'uuid' }) idempotencyKey: string;
    @Column({ name: 'product_id', type: 'uuid' }) productId: string;
    @Column({ name: 'customer_id', type: 'uuid' }) customerId: string;
    @Column('int') quantity: number;
    @Column({ name: 'product_amount_in_cents', type: 'int' }) productAmountInCents: number;
    @Column({ name: 'base_fee_in_cents', type: 'int' }) baseFeeInCents: number;
    @Column({ name: 'delivery_fee_in_cents', type: 'int' }) deliveryFeeInCents: number;
    @Column({ name: 'total_in_cents', type: 'int' }) totalInCents: number;
    @Column({ type: 'varchar', default: 'PENDING' }) status: Transaction['status'];
    @Column({ name: 'gateway_transaction_id', type: 'varchar', nullable: true }) gatewayTransactionId?: string | null;
    @Column({ name: 'payment_started_at', type: 'timestamptz', nullable: true, select: false }) paymentStartedAt?: Date | null;
}