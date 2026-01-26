import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { ISalesOrder, ICreateSalesOrderDto, IDeliverGoodsDto } from '@stock-management/shared';

export const salesOrdersApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<ISalesOrder>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<ISalesOrder>>>('/sales-orders', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<ISalesOrder> => {
    const response = await apiClient.get<ApiResponse<ISalesOrder>>(`/sales-orders/${id}`);
    return response.data.data;
  },

  create: async (data: ICreateSalesOrderDto): Promise<ISalesOrder> => {
    const response = await apiClient.post<ApiResponse<ISalesOrder>>('/sales-orders', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<ICreateSalesOrderDto>): Promise<ISalesOrder> => {
    const response = await apiClient.put<ApiResponse<ISalesOrder>>(`/sales-orders/${id}`, data);
    return response.data.data;
  },

  submit: async (id: string): Promise<ISalesOrder> => {
    const response = await apiClient.post<ApiResponse<ISalesOrder>>(`/sales-orders/${id}/submit`);
    return response.data.data;
  },

  approve: async (id: string): Promise<ISalesOrder> => {
    const response = await apiClient.post<ApiResponse<ISalesOrder>>(`/sales-orders/${id}/approve`);
    return response.data.data;
  },

  deliver: async (id: string, data: IDeliverGoodsDto): Promise<ISalesOrder> => {
    const response = await apiClient.post<ApiResponse<ISalesOrder>>(`/sales-orders/${id}/deliver`, data);
    return response.data.data;
  },

  cancel: async (id: string): Promise<ISalesOrder> => {
    const response = await apiClient.post<ApiResponse<ISalesOrder>>(`/sales-orders/${id}/cancel`);
    return response.data.data;
  },

  createDelivery: async (id: string, data: Record<string, unknown>): Promise<ISalesOrder> => {
    const response = await apiClient.post<ApiResponse<ISalesOrder>>(`/sales-orders/${id}/deliver`, { ...data, salesOrderId: id });
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/sales-orders/${id}`);
  },
};
