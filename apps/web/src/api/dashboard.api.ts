import { apiClient, ApiResponse } from './client';

interface DashboardSummary {
  totalItems: number;
  totalStockValue: number;
  lowStockCount: number;
  pendingApprovals: number;
  todayMovements: number;
}

interface StockValueByWarehouse {
  warehouseId: string;
  warehouseName: string;
  totalValue: number;
}

interface MovementTrend {
  date: string;
  inQuantity: number;
  outQuantity: number;
}

export const dashboardApi = {
  getSummary: async (): Promise<DashboardSummary> => {
    const response = await apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary');
    return response.data.data;
  },

  getStockValueByWarehouse: async (): Promise<StockValueByWarehouse[]> => {
    const response = await apiClient.get<ApiResponse<StockValueByWarehouse[]>>('/dashboard/stock-value-by-warehouse');
    return response.data.data;
  },

  getMovementsTrend: async (timeRange?: string): Promise<MovementTrend[]> => {
    const days = timeRange === '7d' ? 7 : timeRange === '90d' ? 90 : 30;
    const response = await apiClient.get<ApiResponse<MovementTrend[]>>('/dashboard/movements-trend', { params: { days } });
    return response.data.data;
  },

  getLowStockItems: async (warehouseId?: string) => {
    const response = await apiClient.get<ApiResponse<unknown[]>>('/dashboard/low-stock-items', { params: { warehouseId } });
    return response.data.data;
  },

  getExpiringItems: async (warehouseId?: string, days?: number) => {
    const response = await apiClient.get<ApiResponse<unknown[]>>('/dashboard/expiring-items', { params: { warehouseId, days } });
    return response.data.data;
  },

  getRecentActivities: async (limit?: number) => {
    const response = await apiClient.get<ApiResponse<unknown[]>>('/dashboard/recent-activities', { params: { limit } });
    return response.data.data;
  },
};
