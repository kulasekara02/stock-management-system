import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { ISupplier, ICreateSupplierDto, IUpdateSupplierDto } from '@stock-management/shared';

export const suppliersApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<ISupplier>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<ISupplier>>>('/suppliers', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<ISupplier> => {
    const response = await apiClient.get<ApiResponse<ISupplier>>(`/suppliers/${id}`);
    return response.data.data;
  },

  create: async (data: ICreateSupplierDto): Promise<ISupplier> => {
    const response = await apiClient.post<ApiResponse<ISupplier>>('/suppliers', data);
    return response.data.data;
  },

  update: async (id: string, data: IUpdateSupplierDto): Promise<ISupplier> => {
    const response = await apiClient.put<ApiResponse<ISupplier>>(`/suppliers/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/suppliers/${id}`);
  },
};
