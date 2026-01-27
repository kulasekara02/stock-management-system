import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

import { CustomerType, PricingTier } from '@stock-management/shared';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 20 })
  code: string;

  @Column({ length: 200 })
  name: string;

  @Column({
    type: 'varchar2',
    length: 20,
    default: 'RETAIL',
  })
  type: CustomerType;

  @Column({ name: 'contact_person', type: 'varchar2', length: 100, nullable: true })
  contactPerson: string | null;

  @Column({ type: 'varchar2', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar2', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar2', length: 255, nullable: true })
  address: string | null;

  @Column({ type: 'varchar2', length: 100, nullable: true })
  city: string | null;

  @Column({ type: 'varchar2', length: 100, nullable: true })
  state: string | null;

  @Column({ type: 'varchar2', length: 100, nullable: true })
  country: string | null;

  @Column({ name: 'postal_code', type: 'varchar2', length: 20, nullable: true })
  postalCode: string | null;

  @Column({ name: 'credit_limit', type: 'decimal', precision: 15, scale: 2, nullable: true })
  creditLimit: number | null;

  @Column({ name: 'current_balance', type: 'decimal', precision: 15, scale: 2, default: 0 })
  currentBalance: number;

  @Column({
    name: 'pricing_tier',
    type: 'varchar2',
    length: 20,
    default: 'STANDARD',
  })
  pricingTier: PricingTier;

  @Column({ name: 'payment_terms', type: 'varchar2', length: 50, nullable: true })
  paymentTerms: string | null;

  @Column({ type: 'clob', nullable: true })
  notes: string | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date | null;
}
