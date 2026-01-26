import {
  WarehouseType,
  CustomerType,
  PricingTier,
} from '../constants/statuses';

export { WarehouseType, CustomerType, PricingTier };

export interface IItem {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId?: string;
  category?: ICategory;
  unitOfMeasure: string;
  unitPrice: number;
  costPrice: number;
  minStockLevel?: number;
  maxStockLevel?: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  leadTimeDays?: number;
  isBatchTracked: boolean;
  hasExpiryDate: boolean;
  isActive: boolean;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  parent?: ICategory;
  children?: ICategory[];
  level: number;
  path: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWarehouse {
  id: string;
  code: string;
  name: string;
  type: WarehouseType;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  managerId?: string;
  manager?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISupplier {
  id: string;
  code: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  paymentTerms?: string;
  leadTimeDays?: number;
  rating?: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICustomer {
  id: string;
  code: string;
  name: string;
  type: CustomerType;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  creditLimit?: number;
  currentBalance?: number;
  pricingTier?: PricingTier;
  paymentTerms?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateItemDto {
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId?: string;
  unitOfMeasure: string;
  unitPrice: number;
  costPrice: number;
  minStockLevel?: number;
  maxStockLevel?: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  leadTimeDays?: number;
  isBatchTracked?: boolean;
  hasExpiryDate?: boolean;
  imageUrl?: string;
}

export interface IUpdateItemDto extends Partial<ICreateItemDto> {
  isActive?: boolean;
}

export interface ICreateWarehouseDto {
  code: string;
  name: string;
  type: WarehouseType;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  managerId?: string;
}

export interface IUpdateWarehouseDto extends Partial<ICreateWarehouseDto> {
  isActive?: boolean;
}

export interface ICreateSupplierDto {
  code: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  paymentTerms?: string;
  leadTimeDays?: number;
  notes?: string;
}

export interface IUpdateSupplierDto extends Partial<ICreateSupplierDto> {
  isActive?: boolean;
}

export interface ICreateCustomerDto {
  code: string;
  name: string;
  type: CustomerType;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  creditLimit?: number;
  pricingTier?: PricingTier;
  paymentTerms?: string;
  notes?: string;
}

export interface IUpdateCustomerDto extends Partial<ICreateCustomerDto> {
  isActive?: boolean;
}

export interface IItemWarehouseSettings {
  itemId: string;
  warehouseId: string;
  minStockLevel: number;
  maxStockLevel: number;
  reorderPoint: number;
  reorderQuantity: number;
  binLocation?: string;
}
