import { useAuthStore } from '@/store/authStore';
import { Permission } from '@stock-management/shared';

export const usePermissions = () => {
  const { user, hasPermission } = useAuthStore();

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(hasPermission);
  };

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(hasPermission);
  };

  const isAdmin = (): boolean => {
    return user?.role?.name === 'admin';
  };

  const isManager = (): boolean => {
    return user?.role?.name === 'manager' || isAdmin();
  };

  const canApprove = (): boolean => {
    return hasAnyPermission([
      'purchase_order:approve' as Permission,
      'sales_order:approve' as Permission,
      'transfer:approve' as Permission,
      'adjustment:approve' as Permission,
    ]);
  };

  return {
    user,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    isManager,
    canApprove,
  };
};
