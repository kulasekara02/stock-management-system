import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

import { WarehouseType } from '@stock-management/shared';

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 20 })
  code: string;

  @Column({ length: 100 })
  name: string;

  @Column({
    type: 'varchar2',
    length: 20,
    default: 'MAIN',
  })
  type: WarehouseType;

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

  @Column({ type: 'varchar2', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar2', length: 255, nullable: true })
  email: string | null;

  @Column({ name: 'manager_id', type: 'varchar2', length: 36, nullable: true })
  managerId: string | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date | null;
}
