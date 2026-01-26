export enum PurchaseOrderStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PARTIALLY_RECEIVED = 'PARTIALLY_RECEIVED',
  RECEIVED = 'RECEIVED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum SalesOrderStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PARTIALLY_DELIVERED = 'PARTIALLY_DELIVERED',
  DELIVERED = 'DELIVERED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum StockTransferStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  SHIPPED = 'SHIPPED',
  PARTIALLY_RECEIVED = 'PARTIALLY_RECEIVED',
  RECEIVED = 'RECEIVED',
  CANCELLED = 'CANCELLED',
}

export enum StockAdjustmentStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum StockBatchStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  EXPIRED = 'EXPIRED',
  QUARANTINE = 'QUARANTINE',
}

export enum StockMovementType {
  IN = 'IN',
  OUT = 'OUT',
  TRANSFER_IN = 'TRANSFER_IN',
  TRANSFER_OUT = 'TRANSFER_OUT',
  ADJUSTMENT_IN = 'ADJUSTMENT_IN',
  ADJUSTMENT_OUT = 'ADJUSTMENT_OUT',
  RETURN_IN = 'RETURN_IN',
  RETURN_OUT = 'RETURN_OUT',
  OPENING = 'OPENING',
  WRITE_OFF = 'WRITE_OFF',
}

export enum StockMovementDirection {
  IN = 'IN',
  OUT = 'OUT',
}

export enum StockAdjustmentType {
  POSITIVE = 'POSITIVE',
  NEGATIVE = 'NEGATIVE',
  MIXED = 'MIXED',
}

export enum StockAdjustmentReason {
  COUNT_VARIANCE = 'COUNT_VARIANCE',
  DAMAGE = 'DAMAGE',
  THEFT = 'THEFT',
  EXPIRY = 'EXPIRY',
  FOUND = 'FOUND',
  CORRECTION = 'CORRECTION',
  OTHER = 'OTHER',
}

export enum WarehouseType {
  MAIN = 'MAIN',
  DISTRIBUTION = 'DISTRIBUTION',
  RETAIL = 'RETAIL',
  TRANSIT = 'TRANSIT',
}

export enum CustomerType {
  RETAIL = 'RETAIL',
  WHOLESALE = 'WHOLESALE',
  DISTRIBUTOR = 'DISTRIBUTOR',
}

export enum PricingTier {
  STANDARD = 'STANDARD',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
}

export enum NotificationType {
  LOW_STOCK = 'LOW_STOCK',
  EXPIRY_WARNING = 'EXPIRY_WARNING',
  ORDER_APPROVED = 'ORDER_APPROVED',
  ORDER_REJECTED = 'ORDER_REJECTED',
  TRANSFER_APPROVED = 'TRANSFER_APPROVED',
  TRANSFER_SHIPPED = 'TRANSFER_SHIPPED',
  TRANSFER_RECEIVED = 'TRANSFER_RECEIVED',
  ADJUSTMENT_APPROVED = 'ADJUSTMENT_APPROVED',
  ADJUSTMENT_REJECTED = 'ADJUSTMENT_REJECTED',
  SYSTEM = 'SYSTEM',
}

export const ORDER_STATUS_FLOW = {
  PURCHASE_ORDER: {
    [PurchaseOrderStatus.DRAFT]: [PurchaseOrderStatus.PENDING, PurchaseOrderStatus.CANCELLED],
    [PurchaseOrderStatus.PENDING]: [PurchaseOrderStatus.APPROVED, PurchaseOrderStatus.CANCELLED],
    [PurchaseOrderStatus.APPROVED]: [
      PurchaseOrderStatus.PARTIALLY_RECEIVED,
      PurchaseOrderStatus.RECEIVED,
      PurchaseOrderStatus.CANCELLED,
    ],
    [PurchaseOrderStatus.PARTIALLY_RECEIVED]: [
      PurchaseOrderStatus.RECEIVED,
      PurchaseOrderStatus.CLOSED,
    ],
    [PurchaseOrderStatus.RECEIVED]: [PurchaseOrderStatus.CLOSED],
    [PurchaseOrderStatus.CLOSED]: [],
    [PurchaseOrderStatus.CANCELLED]: [],
  },
  SALES_ORDER: {
    [SalesOrderStatus.DRAFT]: [SalesOrderStatus.PENDING, SalesOrderStatus.CANCELLED],
    [SalesOrderStatus.PENDING]: [SalesOrderStatus.APPROVED, SalesOrderStatus.CANCELLED],
    [SalesOrderStatus.APPROVED]: [
      SalesOrderStatus.PARTIALLY_DELIVERED,
      SalesOrderStatus.DELIVERED,
      SalesOrderStatus.CANCELLED,
    ],
    [SalesOrderStatus.PARTIALLY_DELIVERED]: [SalesOrderStatus.DELIVERED, SalesOrderStatus.CLOSED],
    [SalesOrderStatus.DELIVERED]: [SalesOrderStatus.CLOSED],
    [SalesOrderStatus.CLOSED]: [],
    [SalesOrderStatus.CANCELLED]: [],
  },
  TRANSFER: {
    [StockTransferStatus.DRAFT]: [StockTransferStatus.PENDING, StockTransferStatus.CANCELLED],
    [StockTransferStatus.PENDING]: [StockTransferStatus.APPROVED, StockTransferStatus.CANCELLED],
    [StockTransferStatus.APPROVED]: [StockTransferStatus.SHIPPED, StockTransferStatus.CANCELLED],
    [StockTransferStatus.SHIPPED]: [
      StockTransferStatus.PARTIALLY_RECEIVED,
      StockTransferStatus.RECEIVED,
    ],
    [StockTransferStatus.PARTIALLY_RECEIVED]: [StockTransferStatus.RECEIVED],
    [StockTransferStatus.RECEIVED]: [],
    [StockTransferStatus.CANCELLED]: [],
  },
  ADJUSTMENT: {
    [StockAdjustmentStatus.DRAFT]: [
      StockAdjustmentStatus.PENDING,
      StockAdjustmentStatus.CANCELLED,
    ],
    [StockAdjustmentStatus.PENDING]: [
      StockAdjustmentStatus.APPROVED,
      StockAdjustmentStatus.REJECTED,
    ],
    [StockAdjustmentStatus.APPROVED]: [],
    [StockAdjustmentStatus.REJECTED]: [],
    [StockAdjustmentStatus.CANCELLED]: [],
  },
};
