import { apiClient, PaginationParams, PaginatedResponse } from './client';
import { IStockTransfer } from '@stock-management/shared';

type ITransfer = IStockTransfer;

export interface CreateTransferDto {
  sourceWarehouseId: string;
  destinationWarehouseId: string;
  transferDate?: string;
  notes?: string;
  items: Array<{
    itemId: string;
    quantity: number;
  }>;
}

export interface ReceiveTransferDto {
  receivedDate: string;
  items: Array<{
    itemId: string;
    quantityReceived: number;
  }>;
  notes?: string;
}

export const transfersApi = {
  getAll: async (params?: PaginationParams): Promise<PaginatedResponse<ITransfer>> => {
    const response = await apiClient.get('/transfers', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<ITransfer> => {
    const response = await apiClient.get(`/transfers/${id}`);
    return response.data;
  },

  create: async (data: CreateTransferDto): Promise<ITransfer> => {
    const response = await apiClient.post('/transfers', data);
    return response.data;
  },

  approve: async (id: string): Promise<ITransfer> => {
    const response = await apiClient.post(`/transfers/${id}/approve`);
    return response.data;
  },

  ship: async (id: string): Promise<ITransfer> => {
    const response = await apiClient.post(`/transfers/${id}/ship`);
    return response.data;
  },

  receive: async (id: string, data: ReceiveTransferDto): Promise<ITransfer> => {
    const response = await apiClient.post(`/transfers/${id}/receive`, data);
    return response.data;
  },

  cancel: async (id: string): Promise<ITransfer> => {
    const response = await apiClient.post(`/transfers/${id}/cancel`);
    return response.data;
  },
};
