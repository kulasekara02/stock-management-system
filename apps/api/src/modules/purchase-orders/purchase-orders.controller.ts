import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { Request } from 'express';

import { PurchaseOrdersService } from './purchase-orders.service';
import { CreatePODto } from './dto/create-po.dto';
import { ReceiveGoodsDto } from './dto/receive-goods.dto';
import { PaginationDto } from '../../common/utils/pagination.util';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PERMISSIONS, ITokenPayload } from '@stock-management/shared';

@ApiTags('purchase-orders')
@ApiBearerAuth('JWT-auth')
@Controller('purchase-orders')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrdersService: PurchaseOrdersService) {}

  @Get()
  @Permissions(PERMISSIONS.PO_READ)
  @ApiOperation({ summary: 'Get all purchase orders' })
  @ApiResponse({ status: 200, description: 'List of purchase orders' })
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.purchaseOrdersService.findAll(paginationDto);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.PO_READ)
  @ApiOperation({ summary: 'Get purchase order by ID' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Purchase order found' })
  @ApiResponse({ status: 404, description: 'Purchase order not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.PO_CREATE)
  @ApiOperation({ summary: 'Create new purchase order' })
  @ApiResponse({ status: 201, description: 'Purchase order created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(
    @Body() createPODto: CreatePODto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.purchaseOrdersService.create(createPODto, user.sub);
  }

  @Put(':id')
  @Permissions(PERMISSIONS.PO_UPDATE)
  @ApiOperation({ summary: 'Update purchase order' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Purchase order updated successfully' })
  @ApiResponse({ status: 404, description: 'Purchase order not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: Partial<CreatePODto>,
  ) {
    return this.purchaseOrdersService.update(id, updateDto);
  }

  @Post(':id/submit')
  @Permissions(PERMISSIONS.PO_UPDATE)
  @ApiOperation({ summary: 'Submit purchase order for approval' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Purchase order submitted' })
  async submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.submit(id);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.PO_APPROVE)
  @ApiOperation({ summary: 'Approve purchase order' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Purchase order approved' })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.purchaseOrdersService.approve(id, user.sub);
  }

  @Post(':id/receive')
  @Permissions(PERMISSIONS.PO_RECEIVE)
  @ApiOperation({ summary: 'Receive goods for purchase order' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Goods received' })
  async receiveGoods(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() receiveGoodsDto: ReceiveGoodsDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.purchaseOrdersService.receiveGoods(id, receiveGoodsDto, user.sub);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.PO_UPDATE)
  @ApiOperation({ summary: 'Cancel purchase order' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Purchase order cancelled' })
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.cancel(id);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.PO_DELETE)
  @ApiOperation({ summary: 'Delete purchase order' })
  @ApiParam({ name: 'id', description: 'Purchase Order ID' })
  @ApiResponse({ status: 200, description: 'Purchase order deleted' })
  @ApiResponse({ status: 404, description: 'Purchase order not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrdersService.remove(id);
  }
}
