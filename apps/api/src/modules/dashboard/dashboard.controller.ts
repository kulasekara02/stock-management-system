import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PERMISSIONS, ITokenPayload } from '@stock-management/shared';

@ApiTags('dashboard')
@ApiBearerAuth('JWT-auth')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Permissions(PERMISSIONS.DASHBOARD_VIEW)
  @ApiOperation({ summary: 'Get dashboard summary' })
  async getSummary(@CurrentUser() user: ITokenPayload) {
    return this.dashboardService.getSummary(user.warehouseIds);
  }

  @Get('stock-value-by-warehouse')
  @Permissions(PERMISSIONS.DASHBOARD_VIEW)
  @ApiOperation({ summary: 'Get stock value by warehouse' })
  async getStockValueByWarehouse() {
    return this.dashboardService.getStockValueByWarehouse();
  }

  @Get('movements-trend')
  @Permissions(PERMISSIONS.DASHBOARD_VIEW)
  @ApiOperation({ summary: 'Get movements trend' })
  async getMovementsTrend(@Query('days') days?: number) {
    return this.dashboardService.getMovementsTrend(days || 30);
  }

  @Get('low-stock-items')
  @Permissions(PERMISSIONS.DASHBOARD_VIEW)
  @ApiOperation({ summary: 'Get low stock items' })
  async getLowStockItems(@Query('warehouseId') warehouseId?: string) {
    return this.dashboardService.getLowStockItems(warehouseId);
  }

  @Get('expiring-items')
  @Permissions(PERMISSIONS.DASHBOARD_VIEW)
  @ApiOperation({ summary: 'Get expiring items' })
  async getExpiringItems(@Query('warehouseId') warehouseId?: string, @Query('days') days?: number) {
    return this.dashboardService.getExpiringItems(warehouseId, days || 30);
  }

  @Get('recent-activities')
  @Permissions(PERMISSIONS.DASHBOARD_VIEW)
  @ApiOperation({ summary: 'Get recent activities' })
  async getRecentActivities(@Query('limit') limit?: number) {
    return this.dashboardService.getRecentActivities(limit || 10);
  }
}
