import { Permission } from '@stock-management/shared';

export interface RouteConfig {
  path: string;
  label: string;
  icon?: string;
  permissions?: Permission[];
  children?: RouteConfig[];
}

export const routes: RouteConfig[] = [
  { path: '/', label: 'Dashboard', icon: 'Dashboard' },
  { path: '/items', label: 'Items', icon: 'Inventory', permissions: ['item:read'] },
  { path: '/warehouses', label: 'Warehouses', icon: 'Warehouse', permissions: ['warehouse:read'] },
  { path: '/suppliers', label: 'Suppliers', icon: 'LocalShipping', permissions: ['supplier:read'] },
  { path: '/customers', label: 'Customers', icon: 'People', permissions: ['customer:read'] },
  { path: '/purchase-orders', label: 'Purchase Orders', icon: 'ShoppingCart', permissions: ['purchase_order:read'] },
  { path: '/sales-orders', label: 'Sales Orders', icon: 'Receipt', permissions: ['sales_order:read'] },
  { path: '/inventory', label: 'Inventory', icon: 'Assessment', permissions: ['inventory:read'] },
  { path: '/transfers', label: 'Transfers', icon: 'SwapHoriz', permissions: ['transfer:read'] },
  { path: '/reports', label: 'Reports', icon: 'BarChart', permissions: ['report:view'] },
  {
    path: '/settings',
    label: 'Settings',
    icon: 'Settings',
    children: [
      { path: '/settings/users', label: 'Users', permissions: ['user:read'] },
      { path: '/settings/system', label: 'System', permissions: ['settings:read'] },
    ],
  },
];
