import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PERMISSIONS } from '@stock-management/shared';

@ApiTags('settings')
@ApiBearerAuth('JWT-auth')
@Controller('settings')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @Permissions(PERMISSIONS.SETTINGS_READ)
  @ApiOperation({ summary: 'Get all settings' })
  async getAll() {
    return this.settingsService.getAll();
  }

  @Get('general')
  @Permissions(PERMISSIONS.SETTINGS_READ)
  @ApiOperation({ summary: 'Get general settings' })
  async getGeneral() {
    return this.settingsService.getGeneral();
  }

  @Put('general')
  @Permissions(PERMISSIONS.SETTINGS_UPDATE)
  @ApiOperation({ summary: 'Update general settings' })
  async updateGeneral(@Body() settings: Record<string, unknown>) {
    return this.settingsService.updateGeneral(settings);
  }

  @Get('inventory')
  @Permissions(PERMISSIONS.SETTINGS_READ)
  @ApiOperation({ summary: 'Get inventory settings' })
  async getInventory() {
    return this.settingsService.getInventory();
  }

  @Put('inventory')
  @Permissions(PERMISSIONS.SETTINGS_UPDATE)
  @ApiOperation({ summary: 'Update inventory settings' })
  async updateInventory(@Body() settings: Record<string, unknown>) {
    return this.settingsService.updateInventory(settings);
  }
}
