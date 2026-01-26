import { Injectable } from '@nestjs/common';
import { InventoryService } from '../inventory/inventory.service';

@Injectable()
export class DashboardService {
  constructor(private readonly inventoryService: InventoryService) {}

  async getSummary(warehouseIds?: string[]) {
    return {
      totalItems: 0,
      totalStockValue: 0,
      lowStockCount: 0,
      pendingApprovals: 0,
      todayMovements: 0,
    };
  }

  async getStockValueByWarehouse() {
    return [];
  }

  async getMovementsTrend(days: number) {
    return [];
  }

  async getLowStockItems(warehouseId?: string) {
    return this.inventoryService.getLowStockItems(warehouseId);
  }

  async getExpiringItems(warehouseId?: string, days?: number) {
    return this.inventoryService.getExpiringItems(warehouseId, days);
  }

  async getRecentActivities(limit: number) {
    return [];
  }
}
