import { IItem, ISupplier, ICustomer, IWarehouse } from './item.types';
import {
  PurchaseOrderStatus,
  SalesOrderStatus,
} from '../constants/statuses';

export { PurchaseOrderStatus, SalesOrderStatus };

export interface IPurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplier?: ISupplier;
  warehouseId: string;
  warehouse?: IWarehouse;
  status: PurchaseOrderStatus;
  orderDate: Date;
  expectedDeliveryDate?: Date;
  items: IPurchaseOrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  notes?: string;
  createdById: string;
  approvedById?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  itemId: string;
  item?: IItem;
  quantity: number;
  receivedQuantity: number;
  unitPrice: number;
  taxRate: number;
  discountPercent: number;
  totalPrice: number;
  notes?: string;
}

export interface ISalesOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customer?: ICustomer;
  warehouseId: string;
  warehouse?: IWarehouse;
  status: SalesOrderStatus;
  orderDate: Date;
  requiredDate?: Date;
  shippingDate?: Date;
  items: ISalesOrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  shippingAddress?: string;
  notes?: string;
  createdById: string;
  approvedById?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISalesOrderItem {
  id: string;
  salesOrderId: string;
  itemId: string;
  item?: IItem;
  quantity: number;
  deliveredQuantity: number;
  reservedQuantity: number;
  unitPrice: number;
  taxRate: number;
  discountPercent: number;
  totalPrice: number;
  notes?: string;
}

export interface IGoodsReceiptNote {
  id: string;
  grnNumber: string;
  purchaseOrderId: string;
  purchaseOrder?: IPurchaseOrder;
  warehouseId: string;
  warehouse?: IWarehouse;
  receivedDate: Date;
  items: IGoodsReceiptItem[];
  notes?: string;
  receivedById: string;
  createdAt: Date;
}

export interface IGoodsReceiptItem {
  id: string;
  goodsReceiptNoteId: string;
  purchaseOrderItemId: string;
  itemId: string;
  item?: IItem;
  quantity: number;
  batchNumber?: string;
  expiryDate?: Date;
  notes?: string;
}

export interface ICreatePurchaseOrderDto {
  supplierId: string;
  warehouseId: string;
  expectedDeliveryDate?: Date;
  items: ICreatePurchaseOrderItemDto[];
  notes?: string;
}

export interface ICreatePurchaseOrderItemDto {
  itemId: string;
  quantity: number;
  unitPrice: number;
  taxRate?: number;
  discountPercent?: number;
  notes?: string;
}

export interface IReceiveGoodsDto {
  purchaseOrderId: string;
  items: IReceiveGoodsItemDto[];
  notes?: string;
}

export interface IReceiveGoodsItemDto {
  purchaseOrderItemId: string;
  quantity: number;
  batchNumber?: string;
  expiryDate?: Date;
  notes?: string;
}

export interface ICreateSalesOrderDto {
  customerId: string;
  warehouseId: string;
  requiredDate?: Date;
  items: ICreateSalesOrderItemDto[];
  shippingAddress?: string;
  notes?: string;
}

export interface ICreateSalesOrderItemDto {
  itemId: string;
  quantity: number;
  unitPrice: number;
  taxRate?: number;
  discountPercent?: number;
  notes?: string;
}

export interface IDeliverGoodsDto {
  salesOrderId: string;
  items: IDeliverGoodsItemDto[];
  notes?: string;
}

export interface IDeliverGoodsItemDto {
  salesOrderItemId: string;
  quantity: number;
  batchNumber?: string;
  notes?: string;
}
