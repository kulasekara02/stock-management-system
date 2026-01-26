import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { IPurchaseOrder, ICreatePurchaseOrderDto } from '@stock-management/shared';

export const purchaseOrdersApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<IPurchaseOrder>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IPurchaseOrder>>>('/purchase-orders', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<IPurchaseOrder> => {
    const response = await apiClient.get<ApiResponse<IPurchaseOrder>>(`/purchase-orders/${id}`);
    return response.data.data;
  },

  create: async (data: ICreatePurchaseOrderDto): Promise<IPurchaseOrder> => {
    const response = await apiClient.post<ApiResponse<IPurchaseOrder>>('/purchase-orders', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<ICreatePurchaseOrderDto>): Promise<IPurchaseOrder> => {
    const response = await apiClient.put<ApiResponse<IPurchaseOrder>>(`/purchase-orders/${id}`, data);
    return response.data.data;
  },

  submit: async (id: string): Promise<IPurchaseOrder> => {
    const response = await apiClient.post<ApiResponse<IPurchaseOrder>>(`/purchase-orders/${id}/submit`);
    return response.data.data;
  },

  approve: async (id: string): Promise<IPurchaseOrder> => {
    const response = await apiClient.post<ApiResponse<IPurchaseOrder>>(`/purchase-orders/${id}/approve`);
    return response.data.data;
  },

  receiveGoods: async (id: string, data: Record<string, unknown>): Promise<IPurchaseOrder> => {
    const response = await apiClient.post<ApiResponse<IPurchaseOrder>>(`/purchase-orders/${id}/receive`, { ...data, purchaseOrderId: id });
    return response.data.data;
  },

  cancel: async (id: string): Promise<IPurchaseOrder> => {
    const response = await apiClient.post<ApiResponse<IPurchaseOrder>>(`/purchase-orders/${id}/cancel`);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/purchase-orders/${id}`);
  },
};
