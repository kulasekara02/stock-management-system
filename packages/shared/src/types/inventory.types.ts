import { IItem, IWarehouse } from './item.types';
import {
  StockBatchStatus,
  StockMovementType,
  StockMovementDirection,
  StockTransferStatus,
  StockAdjustmentStatus,
  StockAdjustmentType,
  StockAdjustmentReason,
} from '../constants/statuses';

export {
  StockBatchStatus,
  StockMovementType,
  StockMovementDirection,
  StockTransferStatus,
  StockAdjustmentStatus,
  StockAdjustmentType,
  StockAdjustmentReason,
};

export interface IStockLevel {
  id: string;
  itemId: string;
  item?: IItem;
  warehouseId: string;
  warehouse?: IWarehouse;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lastMovementAt?: Date;
  updatedAt: Date;
}

export interface IStockBatch {
  id: string;
  itemId: string;
  item?: IItem;
  warehouseId: string;
  warehouse?: IWarehouse;
  batchNumber: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  expiryDate?: Date;
  receivedDate: Date;
  status: StockBatchStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStockMovement {
  id: string;
  movementNumber: string;
  itemId: string;
  item?: IItem;
  warehouseId: string;
  warehouse?: IWarehouse;
  type: StockMovementType;
  direction: StockMovementDirection;
  quantity: number;
  unitCost: number;
  totalCost: number;
  batchNumber?: string;
  referenceType?: StockMovementReferenceType;
  referenceId?: string;
  referenceNumber?: string;
  sourceWarehouseId?: string;
  sourceWarehouse?: IWarehouse;
  destinationWarehouseId?: string;
  destinationWarehouse?: IWarehouse;
  reason?: string;
  notes?: string;
  createdById: string;
  createdAt: Date;
}

export type StockMovementReferenceType =
  | 'PURCHASE_ORDER'
  | 'SALES_ORDER'
  | 'TRANSFER'
  | 'ADJUSTMENT'
  | 'OPENING'
  | 'MANUAL';

export interface IStockTransfer {
  id: string;
  transferNumber: string;
  sourceWarehouseId: string;
  sourceWarehouse?: IWarehouse;
  destinationWarehouseId: string;
  destinationWarehouse?: IWarehouse;
  status: StockTransferStatus;
  requestedDate: Date;
  shippedDate?: Date;
  receivedDate?: Date;
  items: IStockTransferItem[];
  notes?: string;
  requestedById: string;
  approvedById?: string;
  approvedAt?: Date;
  shippedById?: string;
  receivedById?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStockTransferItem {
  id: string;
  stockTransferId: string;
  itemId: string;
  item?: IItem;
  quantity: number;
  shippedQuantity: number;
  receivedQuantity: number;
  batchNumber?: string;
  notes?: string;
}

export interface IStockAdjustment {
  id: string;
  adjustmentNumber: string;
  warehouseId: string;
  warehouse?: IWarehouse;
  status: StockAdjustmentStatus;
  type: StockAdjustmentType;
  reason: StockAdjustmentReason;
  adjustmentDate: Date;
  items: IStockAdjustmentItem[];
  notes?: string;
  createdById: string;
  approvedById?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStockAdjustmentItem {
  id: string;
  stockAdjustmentId: string;
  itemId: string;
  item?: IItem;
  currentQuantity: number;
  adjustedQuantity: number;
  varianceQuantity: number;
  batchNumber?: string;
  unitCost: number;
  totalCost: number;
  notes?: string;
}

export interface IStockInDto {
  warehouseId: string;
  items: IStockInItemDto[];
  notes?: string;
}

export interface IStockInItemDto {
  itemId: string;
  quantity: number;
  unitCost: number;
  batchNumber?: string;
  expiryDate?: Date;
  notes?: string;
}

export interface IStockOutDto {
  warehouseId: string;
  items: IStockOutItemDto[];
  reason?: string;
  notes?: string;
}

export interface IStockOutItemDto {
  itemId: string;
  quantity: number;
  batchNumber?: string;
  notes?: string;
}

export interface IOpeningStockDto {
  warehouseId: string;
  items: IOpeningStockItemDto[];
  effectiveDate: Date;
  notes?: string;
}

export interface IOpeningStockItemDto {
  itemId: string;
  quantity: number;
  unitCost: number;
  batchNumber?: string;
  expiryDate?: Date;
}

export interface ICreateTransferDto {
  sourceWarehouseId: string;
  destinationWarehouseId: string;
  items: ICreateTransferItemDto[];
  notes?: string;
}

export interface ICreateTransferItemDto {
  itemId: string;
  quantity: number;
  batchNumber?: string;
  notes?: string;
}

export interface IReceiveTransferDto {
  transferId: string;
  items: IReceiveTransferItemDto[];
  notes?: string;
}

export interface IReceiveTransferItemDto {
  transferItemId: string;
  quantity: number;
  notes?: string;
}

export interface ICreateAdjustmentDto {
  warehouseId: string;
  reason: StockAdjustmentReason;
  items: ICreateAdjustmentItemDto[];
  notes?: string;
}

export interface ICreateAdjustmentItemDto {
  itemId: string;
  adjustedQuantity: number;
  batchNumber?: string;
  notes?: string;
}

export interface IStockValuation {
  itemId: string;
  itemName: string;
  sku: string;
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
  valuationMethod: ValuationMethod;
}

export type ValuationMethod = 'FIFO' | 'WEIGHTED_AVERAGE' | 'STANDARD_COST';

export interface ILowStockAlert {
  itemId: string;
  itemName: string;
  sku: string;
  warehouseId: string;
  warehouseName: string;
  currentQuantity: number;
  reorderPoint: number;
  reorderQuantity: number;
  status: 'LOW' | 'CRITICAL' | 'OUT_OF_STOCK';
}

export interface IExpiryAlert {
  itemId: string;
  itemName: string;
  sku: string;
  warehouseId: string;
  warehouseName: string;
  batchNumber: string;
  quantity: number;
  expiryDate: Date;
  daysUntilExpiry: number;
  status: 'EXPIRING_SOON' | 'EXPIRED';
}

// Alias for IStockTransfer
export type ITransfer = IStockTransfer;
