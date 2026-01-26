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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

import { SalesOrdersService } from './sales-orders.service';
import { CreateSODto } from './dto/create-so.dto';
import { DeliverDto } from './dto/deliver.dto';
import { PaginationDto } from '../../common/utils/pagination.util';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PERMISSIONS, ITokenPayload } from '@stock-management/shared';

@ApiTags('sales-orders')
@ApiBearerAuth('JWT-auth')
@Controller('sales-orders')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SalesOrdersController {
  constructor(private readonly salesOrdersService: SalesOrdersService) {}

  @Get()
  @Permissions(PERMISSIONS.SO_READ)
  @ApiOperation({ summary: 'Get all sales orders' })
  @ApiResponse({ status: 200, description: 'List of sales orders' })
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.salesOrdersService.findAll(paginationDto);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.SO_READ)
  @ApiOperation({ summary: 'Get sales order by ID' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Sales order found' })
  @ApiResponse({ status: 404, description: 'Sales order not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.salesOrdersService.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.SO_CREATE)
  @ApiOperation({ summary: 'Create new sales order' })
  @ApiResponse({ status: 201, description: 'Sales order created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(
    @Body() createSODto: CreateSODto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.salesOrdersService.create(createSODto, user.sub);
  }

  @Put(':id')
  @Permissions(PERMISSIONS.SO_UPDATE)
  @ApiOperation({ summary: 'Update sales order' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Sales order updated successfully' })
  @ApiResponse({ status: 404, description: 'Sales order not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: Partial<CreateSODto>,
  ) {
    return this.salesOrdersService.update(id, updateDto);
  }

  @Post(':id/submit')
  @Permissions(PERMISSIONS.SO_UPDATE)
  @ApiOperation({ summary: 'Submit sales order for approval' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Sales order submitted' })
  async submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.salesOrdersService.submit(id);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.SO_APPROVE)
  @ApiOperation({ summary: 'Approve sales order and reserve stock' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Sales order approved' })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.salesOrdersService.approve(id, user.sub);
  }

  @Post(':id/deliver')
  @Permissions(PERMISSIONS.SO_DELIVER)
  @ApiOperation({ summary: 'Deliver goods for sales order' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Goods delivered' })
  async deliver(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() deliverDto: DeliverDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.salesOrdersService.deliver(id, deliverDto, user.sub);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.SO_UPDATE)
  @ApiOperation({ summary: 'Cancel sales order' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Sales order cancelled' })
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.salesOrdersService.cancel(id);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.SO_DELETE)
  @ApiOperation({ summary: 'Delete sales order' })
  @ApiParam({ name: 'id', description: 'Sales Order ID' })
  @ApiResponse({ status: 200, description: 'Sales order deleted' })
  @ApiResponse({ status: 404, description: 'Sales order not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.salesOrdersService.remove(id);
  }
}
