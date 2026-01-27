import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('suppliers')
export class Supplier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 20 })
  code: string;

  @Column({ length: 200 })
  name: string;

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

  @Column({ name: 'payment_terms', type: 'varchar2', length: 50, nullable: true })
  paymentTerms: string | null;

  @Column({ name: 'lead_time_days', type: 'int', nullable: true })
  leadTimeDays: number | null;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  rating: number | null;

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
