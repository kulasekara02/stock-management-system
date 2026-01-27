import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Category } from './category.entity';

@Entity('items')
export class Item {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  sku: string;

  @Column({ type: 'varchar2', unique: true, length: 50, nullable: true })
  barcode: string | null;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'clob', nullable: true })
  description: string | null;

  @Column({ name: 'category_id', type: 'varchar2', length: 36, nullable: true })
  categoryId: string | null;

  @ManyToOne(() => Category, { eager: false })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ name: 'unit_of_measure', length: 20, default: 'PCS' })
  unitOfMeasure: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 15, scale: 2, default: 0 })
  unitPrice: number;

  @Column({ name: 'cost_price', type: 'decimal', precision: 15, scale: 2, default: 0 })
  costPrice: number;

  @Column({ name: 'min_stock_level', type: 'int', nullable: true })
  minStockLevel: number | null;

  @Column({ name: 'max_stock_level', type: 'int', nullable: true })
  maxStockLevel: number | null;

  @Column({ name: 'reorder_point', type: 'int', nullable: true })
  reorderPoint: number | null;

  @Column({ name: 'reorder_quantity', type: 'int', nullable: true })
  reorderQuantity: number | null;

  @Column({ name: 'lead_time_days', type: 'int', nullable: true })
  leadTimeDays: number | null;

  @Column({ name: 'is_batch_tracked', default: false })
  isBatchTracked: boolean;

  @Column({ name: 'has_expiry_date', default: false })
  hasExpiryDate: boolean;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'image_url', type: 'varchar2', length: 500, nullable: true })
  imageUrl: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date | null;
}
