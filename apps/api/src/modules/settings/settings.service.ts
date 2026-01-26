import { Injectable } from '@nestjs/common';

@Injectable()
export class SettingsService {
  private settings: Record<string, Record<string, unknown>> = {
    general: {
      companyName: 'Stock Management System',
      currency: 'USD',
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: 'HH:mm:ss',
    },
    inventory: {
      allowNegativeStock: false,
      defaultValuationMethod: 'FIFO',
      lowStockThresholdPercent: 20,
      expiryWarningDays: 30,
      autoReserveOnApproval: true,
    },
  };

  async getAll() {
    return this.settings;
  }

  async getGeneral() {
    return this.settings.general;
  }

  async updateGeneral(settings: Record<string, unknown>) {
    this.settings.general = { ...this.settings.general, ...settings };
    return this.settings.general;
  }

  async getInventory() {
    return this.settings.inventory;
  }

  async updateInventory(settings: Record<string, unknown>) {
    this.settings.inventory = { ...this.settings.inventory, ...settings };
    return this.settings.inventory;
  }
}
