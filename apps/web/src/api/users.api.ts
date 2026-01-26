import { apiClient, ApiResponse, PaginatedResponse, PaginationParams } from './client';
import { IUser, IRole, ICreateUserDto, IUpdateUserDto } from '@stock-management/shared';

export const usersApi = {
  getAll: async (params?: PaginationParams): Promise<PaginatedResponse<IUser>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IUser>>>('/users', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<IUser> => {
    const response = await apiClient.get<ApiResponse<IUser>>(`/users/${id}`);
    return response.data.data;
  },

  create: async (data: ICreateUserDto): Promise<IUser> => {
    const response = await apiClient.post<ApiResponse<IUser>>('/users', data);
    return response.data.data;
  },

  update: async (id: string, data: IUpdateUserDto): Promise<IUser> => {
    const response = await apiClient.put<ApiResponse<IUser>>(`/users/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },

  getRoles: async (): Promise<IRole[]> => {
    const response = await apiClient.get<ApiResponse<IRole[]>>('/roles');
    return response.data.data;
  },

  resetPassword: async (id: string, newPassword: string): Promise<void> => {
    await apiClient.post(`/users/${id}/reset-password`, { newPassword });
  },
};
