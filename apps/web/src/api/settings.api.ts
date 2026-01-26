import { apiClient } from './client';

export interface SystemSettings {
  companyName?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  taxId?: string;
  currency?: string;
  valuationMethod?: string;
  lowStockAlertDays?: number;
  expiryAlertDays?: number;
  allowNegativeStock?: boolean;
  requireBatchForTracked?: boolean;
  poPrefix?: string;
  soPrefix?: string;
  transferPrefix?: string;
  adjustmentPrefix?: string;
  requirePOApproval?: boolean;
  requireSOApproval?: boolean;
  emailNotifications?: boolean;
  lowStockNotify?: boolean;
  expiryNotify?: boolean;
  orderNotify?: boolean;
  [key: string]: any;
}

export const settingsApi = {
  getAll: async (): Promise<SystemSettings> => {
    const response = await apiClient.get('/settings');
    return response.data;
  },

  get: async (key: string): Promise<{ key: string; value: any }> => {
    const response = await apiClient.get(`/settings/${key}`);
    return response.data;
  },

  update: async (settings: Partial<SystemSettings>): Promise<SystemSettings> => {
    const response = await apiClient.patch('/settings', settings);
    return response.data;
  },

  set: async (key: string, value: any): Promise<{ key: string; value: any }> => {
    const response = await apiClient.put(`/settings/${key}`, { value });
    return response.data;
  },
};
