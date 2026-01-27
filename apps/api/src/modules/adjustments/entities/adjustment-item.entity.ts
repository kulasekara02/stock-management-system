import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { StockAdjustment } from './adjustment.entity';
import { Item } from '../../items/entities/item.entity';

@Entity('stock_adjustment_items')
export class StockAdjustmentItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'stock_adjustment_id' })
  stockAdjustmentId: string;

  @ManyToOne(() => StockAdjustment, (adj) => adj.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stock_adjustment_id' })
  stockAdjustment: StockAdjustment;

  @Column({ name: 'item_id' })
  itemId: string;

  @ManyToOne(() => Item)
  @JoinColumn({ name: 'item_id' })
  item: Item;

  @Column({ name: 'current_quantity', type: 'decimal', precision: 15, scale: 4 })
  currentQuantity: number;

  @Column({ name: 'adjusted_quantity', type: 'decimal', precision: 15, scale: 4 })
  adjustedQuantity: number;

  @Column({ name: 'variance_quantity', type: 'decimal', precision: 15, scale: 4 })
  varianceQuantity: number;

  @Column({ name: 'batch_number', type: 'varchar2', length: 50, nullable: true })
  batchNumber: string | null;

  @Column({ name: 'unit_cost', type: 'decimal', precision: 15, scale: 2, default: 0 })
  unitCost: number;

  @Column({ name: 'total_cost', type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalCost: number;

  @Column({ type: 'clob', nullable: true })
  notes: string | null;
}
