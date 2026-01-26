import { apiClient, ApiResponse } from './client';
import { IAuthResponse, ILoginDto, IUser } from '@stock-management/shared';

export const authApi = {
  login: async (data: ILoginDto): Promise<IAuthResponse> => {
    const response = await apiClient.post<ApiResponse<IAuthResponse>>('/auth/login', data);
    return response.data.data;
  },

  register: async (data: { username: string; email: string; password: string; firstName: string; lastName: string }) => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>('/auth/register', data);
    return response.data.data;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  refreshToken: async (): Promise<{ accessToken: string }> => {
    const response = await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
    return response.data.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data.data;
  },

  forgotPassword: async (email: string) => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>('/auth/password/forgot', { email });
    return response.data.data;
  },

  resetPassword: async (data: { token: string; newPassword: string }) => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>('/auth/password/reset', data);
    return response.data.data;
  },

  getMe: async (): Promise<IUser> => {
    const response = await apiClient.get<ApiResponse<IUser>>('/users/me');
    return response.data.data;
  },
};
