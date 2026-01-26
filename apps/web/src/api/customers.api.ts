import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { ICustomer, ICreateCustomerDto, IUpdateCustomerDto } from '@stock-management/shared';

export const customersApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<ICustomer>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<ICustomer>>>('/customers', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<ICustomer> => {
    const response = await apiClient.get<ApiResponse<ICustomer>>(`/customers/${id}`);
    return response.data.data;
  },

  create: async (data: ICreateCustomerDto): Promise<ICustomer> => {
    const response = await apiClient.post<ApiResponse<ICustomer>>('/customers', data);
    return response.data.data;
  },

  update: async (id: string, data: IUpdateCustomerDto): Promise<ICustomer> => {
    const response = await apiClient.put<ApiResponse<ICustomer>>(`/customers/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/customers/${id}`);
  },
};
