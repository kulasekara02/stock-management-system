export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff',
  AUDITOR: 'auditor',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  // User permissions
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',

  // Role permissions
  ROLE_CREATE: 'role:create',
  ROLE_READ: 'role:read',
  ROLE_UPDATE: 'role:update',
  ROLE_DELETE: 'role:delete',

  // Item permissions
  ITEM_CREATE: 'item:create',
  ITEM_READ: 'item:read',
  ITEM_UPDATE: 'item:update',
  ITEM_DELETE: 'item:delete',

  // Category permissions
  CATEGORY_CREATE: 'category:create',
  CATEGORY_READ: 'category:read',
  CATEGORY_UPDATE: 'category:update',
  CATEGORY_DELETE: 'category:delete',

  // Warehouse permissions
  WAREHOUSE_CREATE: 'warehouse:create',
  WAREHOUSE_READ: 'warehouse:read',
  WAREHOUSE_UPDATE: 'warehouse:update',
  WAREHOUSE_DELETE: 'warehouse:delete',

  // Supplier permissions
  SUPPLIER_CREATE: 'supplier:create',
  SUPPLIER_READ: 'supplier:read',
  SUPPLIER_UPDATE: 'supplier:update',
  SUPPLIER_DELETE: 'supplier:delete',

  // Customer permissions
  CUSTOMER_CREATE: 'customer:create',
  CUSTOMER_READ: 'customer:read',
  CUSTOMER_UPDATE: 'customer:update',
  CUSTOMER_DELETE: 'customer:delete',

  // Purchase Order permissions
  PO_CREATE: 'purchase_order:create',
  PO_READ: 'purchase_order:read',
  PO_UPDATE: 'purchase_order:update',
  PO_DELETE: 'purchase_order:delete',
  PO_APPROVE: 'purchase_order:approve',
  PO_RECEIVE: 'purchase_order:receive',

  // Sales Order permissions
  SO_CREATE: 'sales_order:create',
  SO_READ: 'sales_order:read',
  SO_UPDATE: 'sales_order:update',
  SO_DELETE: 'sales_order:delete',
  SO_APPROVE: 'sales_order:approve',
  SO_DELIVER: 'sales_order:deliver',

  // Inventory permissions
  INVENTORY_READ: 'inventory:read',
  INVENTORY_STOCK_IN: 'inventory:stock_in',
  INVENTORY_STOCK_OUT: 'inventory:stock_out',
  INVENTORY_OPENING: 'inventory:opening',

  // Transfer permissions
  TRANSFER_CREATE: 'transfer:create',
  TRANSFER_READ: 'transfer:read',
  TRANSFER_UPDATE: 'transfer:update',
  TRANSFER_APPROVE: 'transfer:approve',
  TRANSFER_SHIP: 'transfer:ship',
  TRANSFER_RECEIVE: 'transfer:receive',

  // Adjustment permissions
  ADJUSTMENT_CREATE: 'adjustment:create',
  ADJUSTMENT_READ: 'adjustment:read',
  ADJUSTMENT_APPROVE: 'adjustment:approve',

  // Report permissions
  REPORT_VIEW: 'report:view',
  REPORT_EXPORT: 'report:export',

  // Dashboard permissions
  DASHBOARD_VIEW: 'dashboard:view',

  // Audit permissions
  AUDIT_VIEW: 'audit:view',

  // Settings permissions
  SETTINGS_READ: 'settings:read',
  SETTINGS_UPDATE: 'settings:update',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
  [ROLES.MANAGER]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ROLE_READ,
    PERMISSIONS.ITEM_CREATE,
    PERMISSIONS.ITEM_READ,
    PERMISSIONS.ITEM_UPDATE,
    PERMISSIONS.CATEGORY_CREATE,
    PERMISSIONS.CATEGORY_READ,
    PERMISSIONS.CATEGORY_UPDATE,
    PERMISSIONS.WAREHOUSE_READ,
    PERMISSIONS.SUPPLIER_CREATE,
    PERMISSIONS.SUPPLIER_READ,
    PERMISSIONS.SUPPLIER_UPDATE,
    PERMISSIONS.CUSTOMER_CREATE,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.CUSTOMER_UPDATE,
    PERMISSIONS.PO_CREATE,
    PERMISSIONS.PO_READ,
    PERMISSIONS.PO_UPDATE,
    PERMISSIONS.PO_APPROVE,
    PERMISSIONS.PO_RECEIVE,
    PERMISSIONS.SO_CREATE,
    PERMISSIONS.SO_READ,
    PERMISSIONS.SO_UPDATE,
    PERMISSIONS.SO_APPROVE,
    PERMISSIONS.SO_DELIVER,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_STOCK_IN,
    PERMISSIONS.INVENTORY_STOCK_OUT,
    PERMISSIONS.INVENTORY_OPENING,
    PERMISSIONS.TRANSFER_CREATE,
    PERMISSIONS.TRANSFER_READ,
    PERMISSIONS.TRANSFER_UPDATE,
    PERMISSIONS.TRANSFER_APPROVE,
    PERMISSIONS.TRANSFER_SHIP,
    PERMISSIONS.TRANSFER_RECEIVE,
    PERMISSIONS.ADJUSTMENT_CREATE,
    PERMISSIONS.ADJUSTMENT_READ,
    PERMISSIONS.ADJUSTMENT_APPROVE,
    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_EXPORT,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.AUDIT_VIEW,
  ],
  [ROLES.STAFF]: [
    PERMISSIONS.ITEM_READ,
    PERMISSIONS.CATEGORY_READ,
    PERMISSIONS.WAREHOUSE_READ,
    PERMISSIONS.SUPPLIER_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.PO_CREATE,
    PERMISSIONS.PO_READ,
    PERMISSIONS.PO_RECEIVE,
    PERMISSIONS.SO_CREATE,
    PERMISSIONS.SO_READ,
    PERMISSIONS.SO_DELIVER,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_STOCK_IN,
    PERMISSIONS.INVENTORY_STOCK_OUT,
    PERMISSIONS.TRANSFER_CREATE,
    PERMISSIONS.TRANSFER_READ,
    PERMISSIONS.TRANSFER_SHIP,
    PERMISSIONS.TRANSFER_RECEIVE,
    PERMISSIONS.ADJUSTMENT_CREATE,
    PERMISSIONS.ADJUSTMENT_READ,
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  [ROLES.AUDITOR]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ROLE_READ,
    PERMISSIONS.ITEM_READ,
    PERMISSIONS.CATEGORY_READ,
    PERMISSIONS.WAREHOUSE_READ,
    PERMISSIONS.SUPPLIER_READ,
    PERMISSIONS.CUSTOMER_READ,
    PERMISSIONS.PO_READ,
    PERMISSIONS.SO_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.TRANSFER_READ,
    PERMISSIONS.ADJUSTMENT_READ,
    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_EXPORT,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.AUDIT_VIEW,
  ],
};
