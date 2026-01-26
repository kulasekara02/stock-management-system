import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { IItem, ICategory, ICreateItemDto, IUpdateItemDto } from '@stock-management/shared';

export const itemsApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<IItem>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IItem>>>('/items', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<IItem> => {
    const response = await apiClient.get<ApiResponse<IItem>>(`/items/${id}`);
    return response.data.data;
  },

  getBySku: async (sku: string): Promise<IItem> => {
    const response = await apiClient.get<ApiResponse<IItem>>(`/items/sku/${sku}`);
    return response.data.data;
  },

  search: async (query: string): Promise<IItem[]> => {
    const response = await apiClient.get<ApiResponse<IItem[]>>('/items/search', { params: { q: query } });
    return response.data.data;
  },

  create: async (data: ICreateItemDto): Promise<IItem> => {
    const response = await apiClient.post<ApiResponse<IItem>>('/items', data);
    return response.data.data;
  },

  update: async (id: string, data: IUpdateItemDto): Promise<IItem> => {
    const response = await apiClient.put<ApiResponse<IItem>>(`/items/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/items/${id}`);
  },

  getCategories: async (): Promise<ICategory[]> => {
    const response = await apiClient.get<ApiResponse<ICategory[]>>('/items/categories');
    return response.data.data;
  },
};
