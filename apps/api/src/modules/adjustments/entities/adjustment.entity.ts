import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, OneToMany, JoinColumn,
} from 'typeorm';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';
import { StockAdjustmentItem } from './adjustment-item.entity';
import { StockAdjustmentStatus, StockAdjustmentType, StockAdjustmentReason } from '@stock-management/shared';

@Entity('stock_adjustments')
export class StockAdjustment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'adjustment_number', unique: true, length: 30 })
  adjustmentNumber: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ type: 'varchar', length: 20, default: 'DRAFT' })
  status: StockAdjustmentStatus;

  @Column({ type: 'varchar', length: 20, nullable: true })
  type: StockAdjustmentType;

  @Column({ type: 'varchar', length: 30 })
  reason: StockAdjustmentReason;

  @Column({ name: 'adjustment_date', type: 'timestamp' })
  adjustmentDate: Date;

  @OneToMany(() => StockAdjustmentItem, (item) => item.stockAdjustment, { cascade: true })
  items: StockAdjustmentItem[];

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'created_by_id' })
  createdById: string;

  @Column({ name: 'approved_by_id', nullable: true })
  approvedById: string | null;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
