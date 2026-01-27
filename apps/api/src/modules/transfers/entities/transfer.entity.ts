import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

import { Warehouse } from '../../warehouses/entities/warehouse.entity';
import { StockTransferItem } from './transfer-item.entity';
import { StockTransferStatus } from '@stock-management/shared';

@Entity('stock_transfers')
export class StockTransfer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'transfer_number', unique: true, length: 30 })
  transferNumber: string;

  @Column({ name: 'source_warehouse_id' })
  sourceWarehouseId: string;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'source_warehouse_id' })
  sourceWarehouse: Warehouse;

  @Column({ name: 'destination_warehouse_id' })
  destinationWarehouseId: string;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'destination_warehouse_id' })
  destinationWarehouse: Warehouse;

  @Column({ type: 'varchar2', length: 30, default: 'DRAFT' })
  status: StockTransferStatus;

  @Column({ name: 'requested_date', type: 'timestamp' })
  requestedDate: Date;

  @Column({ name: 'shipped_date', type: 'timestamp', nullable: true })
  shippedDate: Date | null;

  @Column({ name: 'received_date', type: 'timestamp', nullable: true })
  receivedDate: Date | null;

  @OneToMany(() => StockTransferItem, (item) => item.stockTransfer, { cascade: true })
  items: StockTransferItem[];

  @Column({ type: 'clob', nullable: true })
  notes: string | null;

  @Column({ name: 'requested_by_id' })
  requestedById: string;

  @Column({ name: 'approved_by_id', type: 'varchar2', length: 36, nullable: true })
  approvedById: string | null;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt: Date | null;

  @Column({ name: 'shipped_by_id', type: 'varchar2', length: 36, nullable: true })
  shippedById: string | null;

  @Column({ name: 'received_by_id', type: 'varchar2', length: 36, nullable: true })
  receivedById: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
