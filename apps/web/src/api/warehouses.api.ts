import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { IWarehouse, ICreateWarehouseDto, IUpdateWarehouseDto } from '@stock-management/shared';

export const warehousesApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<IWarehouse>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IWarehouse>>>('/warehouses', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<IWarehouse> => {
    const response = await apiClient.get<ApiResponse<IWarehouse>>(`/warehouses/${id}`);
    return response.data.data;
  },

  create: async (data: ICreateWarehouseDto): Promise<IWarehouse> => {
    const response = await apiClient.post<ApiResponse<IWarehouse>>('/warehouses', data);
    return response.data.data;
  },

  update: async (id: string, data: IUpdateWarehouseDto): Promise<IWarehouse> => {
    const response = await apiClient.put<ApiResponse<IWarehouse>>(`/warehouses/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/warehouses/${id}`);
  },

  getStockSummary: async (id: string) => {
    const response = await apiClient.get<ApiResponse<{ totalItems: number; totalQuantity: number; totalValue: number }>>(`/warehouses/${id}/stock-summary`);
    return response.data.data;
  },
};
