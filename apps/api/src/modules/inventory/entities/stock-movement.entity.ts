import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Item } from '../../items/entities/item.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';
import {
  StockMovementType,
  StockMovementDirection,
  StockMovementReferenceType,
} from '@stock-management/shared';

@Entity('stock_movements')
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'movement_number', unique: true, length: 30 })
  movementNumber: string;

  @Column({ name: 'item_id' })
  itemId: string;

  @ManyToOne(() => Item)
  @JoinColumn({ name: 'item_id' })
  item: Item;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ type: 'varchar2', length: 30 })
  type: StockMovementType;

  @Column({ type: 'varchar2', length: 10 })
  direction: StockMovementDirection;

  @Column({ type: 'decimal', precision: 15, scale: 4 })
  quantity: number;

  @Column({ name: 'unit_cost', type: 'decimal', precision: 15, scale: 2, default: 0 })
  unitCost: number;

  @Column({ name: 'total_cost', type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalCost: number;

  @Column({ name: 'batch_number', type: 'varchar2', length: 50, nullable: true })
  batchNumber: string | null;

  @Column({ name: 'reference_type', type: 'varchar2', length: 30, nullable: true })
  referenceType: StockMovementReferenceType | null;

  @Column({ name: 'reference_id', type: 'varchar2', length: 36, nullable: true })
  referenceId: string | null;

  @Column({ name: 'reference_number', type: 'varchar2', length: 50, nullable: true })
  referenceNumber: string | null;

  @Column({ name: 'source_warehouse_id', type: 'varchar2', length: 36, nullable: true })
  sourceWarehouseId: string | null;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'source_warehouse_id' })
  sourceWarehouse: Warehouse | null;

  @Column({ name: 'destination_warehouse_id', type: 'varchar2', length: 36, nullable: true })
  destinationWarehouseId: string | null;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'destination_warehouse_id' })
  destinationWarehouse: Warehouse | null;

  @Column({ type: 'varchar2', length: 255, nullable: true })
  reason: string | null;

  @Column({ type: 'clob', nullable: true })
  notes: string | null;

  @Column({ name: 'created_by_id' })
  createdById: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
