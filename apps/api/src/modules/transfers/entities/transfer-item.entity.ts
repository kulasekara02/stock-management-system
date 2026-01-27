import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { StockTransfer } from './transfer.entity';
import { Item } from '../../items/entities/item.entity';

@Entity('stock_transfer_items')
export class StockTransferItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'stock_transfer_id' })
  stockTransferId: string;

  @ManyToOne(() => StockTransfer, (transfer) => transfer.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'stock_transfer_id' })
  stockTransfer: StockTransfer;

  @Column({ name: 'item_id' })
  itemId: string;

  @ManyToOne(() => Item)
  @JoinColumn({ name: 'item_id' })
  item: Item;

  @Column({ type: 'decimal', precision: 15, scale: 4 })
  quantity: number;

  @Column({ name: 'shipped_quantity', type: 'decimal', precision: 15, scale: 4, default: 0 })
  shippedQuantity: number;

  @Column({ name: 'received_quantity', type: 'decimal', precision: 15, scale: 4, default: 0 })
  receivedQuantity: number;

  @Column({ name: 'batch_number', type: 'varchar2', length: 50, nullable: true })
  batchNumber: string | null;

  @Column({ type: 'clob', nullable: true })
  notes: string | null;
}
