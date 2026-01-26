import { apiClient, ApiResponse, PaginatedResponse } from './client';
import { IStockLevel, IStockMovement, IStockBatch, IStockInDto, IStockOutDto, IOpeningStockDto, ILowStockAlert, IExpiryAlert } from '@stock-management/shared';

export const inventoryApi = {
  getStockLevels: async (warehouseIdOrParams?: string | { page?: number; limit?: number; search?: string; warehouseId?: string }): Promise<IStockLevel[]> => {
    const params = typeof warehouseIdOrParams === 'string'
      ? { warehouseId: warehouseIdOrParams }
      : warehouseIdOrParams;
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IStockLevel>>>('/inventory/stock-levels', { params });
    return response.data.data.items;
  },

  getStockLevel: async (warehouseId: string, itemId: string): Promise<IStockLevel> => {
    const response = await apiClient.get<ApiResponse<IStockLevel>>(`/inventory/stock-levels/${warehouseId}/${itemId}`);
    return response.data.data;
  },

  getMovements: async (params?: { page?: number; limit?: number; search?: string; warehouseId?: string; type?: string }): Promise<PaginatedResponse<IStockMovement>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IStockMovement>>>('/inventory/movements', { params });
    return response.data.data;
  },

  getBatches: async (warehouseId: string, itemId: string): Promise<IStockBatch[]> => {
    const response = await apiClient.get<ApiResponse<IStockBatch[]>>(`/inventory/batches/${warehouseId}/${itemId}`);
    return response.data.data;
  },

  getLowStockItems: async (warehouseId?: string): Promise<ILowStockAlert[]> => {
    const response = await apiClient.get<ApiResponse<ILowStockAlert[]>>('/inventory/low-stock', { params: { warehouseId } });
    return response.data.data;
  },

  getExpiringItems: async (warehouseId?: string, days?: number): Promise<IExpiryAlert[]> => {
    const response = await apiClient.get<ApiResponse<IExpiryAlert[]>>('/inventory/expiring', { params: { warehouseId, days } });
    return response.data.data;
  },

  stockIn: async (data: IStockInDto | Record<string, unknown>): Promise<IStockMovement[]> => {
    // Transform flat data to items array format if needed
    const formattedData = 'items' in data ? data : {
      warehouseId: data.warehouseId,
      items: [{ itemId: data.itemId, quantity: data.quantity, unitCost: data.unitCost, batchNumber: data.batchNumber, expiryDate: data.expiryDate ? new Date(data.expiryDate as string) : undefined, notes: data.notes }],
      notes: data.notes,
    };
    const response = await apiClient.post<ApiResponse<IStockMovement[]>>('/inventory/stock-in', formattedData);
    return response.data.data;
  },

  stockOut: async (data: IStockOutDto | Record<string, unknown>): Promise<IStockMovement[]> => {
    // Transform flat data to items array format if needed
    const formattedData = 'items' in data ? data : {
      warehouseId: data.warehouseId,
      items: [{ itemId: data.itemId, quantity: data.quantity, notes: data.notes }],
      reason: data.reason,
      notes: data.notes,
    };
    const response = await apiClient.post<ApiResponse<IStockMovement[]>>('/inventory/stock-out', formattedData);
    return response.data.data;
  },

  openingStock: async (data: IOpeningStockDto | Record<string, unknown>): Promise<IStockMovement[]> => {
    // Transform flat data to items array format if needed
    const formattedData = 'items' in data ? data : {
      warehouseId: data.warehouseId,
      effectiveDate: data.effectiveDate,
      items: data.items,
      notes: data.notes,
    };
    const response = await apiClient.post<ApiResponse<IStockMovement[]>>('/inventory/opening-stock', formattedData);
    return response.data.data;
  },

  setOpeningStock: async (data: IOpeningStockDto): Promise<IStockMovement[]> => {
    const response = await apiClient.post<ApiResponse<IStockMovement[]>>('/inventory/opening-stock', data);
    return response.data.data;
  },

  getWarehouses: async (): Promise<{ id: string; name: string }[]> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<{ id: string; name: string }>>>('/warehouses', { params: { limit: 100 } });
    return response.data.data.items;
  },
};
