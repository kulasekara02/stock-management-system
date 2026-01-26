import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

import { InventoryService } from './inventory.service';
import { StockInDto } from './dto/stock-in.dto';
import { StockOutDto } from './dto/stock-out.dto';
import { OpeningStockDto } from './dto/opening-stock.dto';
import { PaginationDto } from '../../common/utils/pagination.util';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PERMISSIONS, ITokenPayload } from '@stock-management/shared';

@ApiTags('inventory')
@ApiBearerAuth('JWT-auth')
@Controller('inventory')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('stock-levels')
  @Permissions(PERMISSIONS.INVENTORY_READ)
  @ApiOperation({ summary: 'Get all stock levels' })
  @ApiResponse({ status: 200, description: 'List of stock levels' })
  async getStockLevels(@Query() paginationDto: PaginationDto) {
    return this.inventoryService.getStockLevels(paginationDto);
  }

  @Get('stock-levels/:warehouseId/:itemId')
  @Permissions(PERMISSIONS.INVENTORY_READ)
  @ApiOperation({ summary: 'Get stock level for item at warehouse' })
  @ApiParam({ name: 'warehouseId', description: 'Warehouse ID' })
  @ApiParam({ name: 'itemId', description: 'Item ID' })
  @ApiResponse({ status: 200, description: 'Stock level found' })
  async getStockLevel(
    @Param('warehouseId', ParseUUIDPipe) warehouseId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.inventoryService.getStockLevel(warehouseId, itemId);
  }

  @Get('movements')
  @Permissions(PERMISSIONS.INVENTORY_READ)
  @ApiOperation({ summary: 'Get stock movements' })
  @ApiResponse({ status: 200, description: 'List of movements' })
  async getMovements(@Query() paginationDto: PaginationDto) {
    return this.inventoryService.getMovements(paginationDto);
  }

  @Get('batches/:warehouseId/:itemId')
  @Permissions(PERMISSIONS.INVENTORY_READ)
  @ApiOperation({ summary: 'Get batches for item at warehouse' })
  @ApiParam({ name: 'warehouseId', description: 'Warehouse ID' })
  @ApiParam({ name: 'itemId', description: 'Item ID' })
  @ApiResponse({ status: 200, description: 'List of batches' })
  async getBatches(
    @Param('warehouseId', ParseUUIDPipe) warehouseId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.inventoryService.getBatches(warehouseId, itemId);
  }

  @Get('low-stock')
  @Permissions(PERMISSIONS.INVENTORY_READ)
  @ApiOperation({ summary: 'Get low stock items' })
  @ApiResponse({ status: 200, description: 'List of low stock items' })
  async getLowStockItems(@Query('warehouseId') warehouseId?: string) {
    return this.inventoryService.getLowStockItems(warehouseId);
  }

  @Get('expiring')
  @Permissions(PERMISSIONS.INVENTORY_READ)
  @ApiOperation({ summary: 'Get items expiring soon' })
  @ApiResponse({ status: 200, description: 'List of expiring items' })
  async getExpiringItems(
    @Query('warehouseId') warehouseId?: string,
    @Query('days') days?: number,
  ) {
    return this.inventoryService.getExpiringItems(warehouseId, days || 30);
  }

  @Post('stock-in')
  @Permissions(PERMISSIONS.INVENTORY_STOCK_IN)
  @ApiOperation({ summary: 'Manual stock in' })
  @ApiResponse({ status: 201, description: 'Stock added successfully' })
  async stockIn(
    @Body() stockInDto: StockInDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.inventoryService.stockIn(stockInDto, user.sub, 'MANUAL');
  }

  @Post('stock-out')
  @Permissions(PERMISSIONS.INVENTORY_STOCK_OUT)
  @ApiOperation({ summary: 'Manual stock out' })
  @ApiResponse({ status: 201, description: 'Stock removed successfully' })
  async stockOut(
    @Body() stockOutDto: StockOutDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.inventoryService.stockOut(stockOutDto, user.sub, 'MANUAL');
  }

  @Post('opening-stock')
  @Permissions(PERMISSIONS.INVENTORY_OPENING)
  @ApiOperation({ summary: 'Set opening stock' })
  @ApiResponse({ status: 201, description: 'Opening stock set successfully' })
  async setOpeningStock(
    @Body() openingStockDto: OpeningStockDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.inventoryService.setOpeningStock(openingStockDto, user.sub);
  }
}
