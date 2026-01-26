import { apiClient, ApiResponse } from './client';

export const reportsApi = {
  getStockOnHand: async (warehouseId?: string, categoryId?: string) => {
    const response = await apiClient.get<ApiResponse<unknown>>('/reports/stock-on-hand', { params: { warehouseId, categoryId } });
    return response.data.data;
  },

  getStockValuation: async (warehouseId?: string, method?: string) => {
    const response = await apiClient.get<ApiResponse<unknown>>('/reports/stock-valuation', { params: { warehouseId, method } });
    return response.data.data;
  },

  getMovements: async (warehouseId?: string, itemId?: string, startDate?: string, endDate?: string) => {
    const response = await apiClient.get<ApiResponse<unknown>>('/reports/movements', { params: { warehouseId, itemId, startDate, endDate } });
    return response.data.data;
  },

  getPurchaseSummary: async (startDate?: string, endDate?: string) => {
    const response = await apiClient.get<ApiResponse<unknown>>('/reports/purchase-summary', { params: { startDate, endDate } });
    return response.data.data;
  },

  getSalesSummary: async (startDate?: string, endDate?: string) => {
    const response = await apiClient.get<ApiResponse<unknown>>('/reports/sales-summary', { params: { startDate, endDate } });
    return response.data.data;
  },

  getAuditTrail: async (entityType?: string, startDate?: string, endDate?: string) => {
    const response = await apiClient.get<ApiResponse<unknown>>('/reports/audit-trail', { params: { entityType, startDate, endDate } });
    return response.data.data;
  },

  preview: async (reportType: string, params?: Record<string, unknown>) => {
    const response = await apiClient.get<ApiResponse<unknown>>(`/reports/${reportType}/preview`, { params });
    return response.data.data;
  },

  download: async (reportType: string, params?: Record<string, unknown>): Promise<Blob> => {
    const response = await apiClient.get(`/reports/${reportType}/download`, { params, responseType: 'blob' });
    return response.data;
  },
};
