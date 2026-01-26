import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from './ProtectedRoute';

import { LoginPage } from '@/features/auth/LoginPage';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ItemListPage } from '@/features/items/ItemListPage';
import { ItemDetailPage } from '@/features/items/ItemDetailPage';
import { WarehouseListPage } from '@/features/warehouses/WarehouseListPage';
import { SupplierListPage } from '@/features/suppliers/SupplierListPage';
import { CustomerListPage } from '@/features/customers/CustomerListPage';
import { POListPage } from '@/features/purchase-orders/POListPage';
import { PODetailPage } from '@/features/purchase-orders/PODetailPage';
import { SOListPage } from '@/features/sales-orders/SOListPage';
import { SODetailPage } from '@/features/sales-orders/SODetailPage';
import { MovementListPage } from '@/features/inventory/MovementListPage';
import { TransferListPage } from '@/features/transfers/TransferListPage';
import { ReportListPage } from '@/features/reports/ReportListPage';
import { UserListPage } from '@/features/settings/UserListPage';
import { SystemSettings } from '@/features/settings/SystemSettings';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/items" element={<ItemListPage />} />
          <Route path="/items/:id" element={<ItemDetailPage />} />
          <Route path="/warehouses" element={<WarehouseListPage />} />
          <Route path="/suppliers" element={<SupplierListPage />} />
          <Route path="/customers" element={<CustomerListPage />} />
          <Route path="/purchase-orders" element={<POListPage />} />
          <Route path="/purchase-orders/:id" element={<PODetailPage />} />
          <Route path="/sales-orders" element={<SOListPage />} />
          <Route path="/sales-orders/:id" element={<SODetailPage />} />
          <Route path="/inventory" element={<MovementListPage />} />
          <Route path="/transfers" element={<TransferListPage />} />
          <Route path="/reports" element={<ReportListPage />} />
          <Route path="/settings/users" element={<UserListPage />} />
          <Route path="/settings/system" element={<SystemSettings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
