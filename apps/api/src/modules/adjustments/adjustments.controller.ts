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
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

import { AdjustmentsService } from './adjustments.service';
import { CreateAdjustmentDto } from './dto/create-adjustment.dto';
import { PaginationDto } from '../../common/utils/pagination.util';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PERMISSIONS, ITokenPayload } from '@stock-management/shared';

@ApiTags('adjustments')
@ApiBearerAuth('JWT-auth')
@Controller('adjustments')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdjustmentsController {
  constructor(private readonly adjustmentsService: AdjustmentsService) {}

  @Get()
  @Permissions(PERMISSIONS.ADJUSTMENT_READ)
  @ApiOperation({ summary: 'Get all adjustments' })
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.adjustmentsService.findAll(paginationDto);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.ADJUSTMENT_READ)
  @ApiOperation({ summary: 'Get adjustment by ID' })
  @ApiParam({ name: 'id', description: 'Adjustment ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.adjustmentsService.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.ADJUSTMENT_CREATE)
  @ApiOperation({ summary: 'Create new adjustment' })
  async create(@Body() dto: CreateAdjustmentDto, @CurrentUser() user: ITokenPayload) {
    return this.adjustmentsService.create(dto, user.sub);
  }

  @Post(':id/submit')
  @Permissions(PERMISSIONS.ADJUSTMENT_CREATE)
  @ApiOperation({ summary: 'Submit adjustment for approval' })
  async submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.adjustmentsService.submit(id);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.ADJUSTMENT_APPROVE)
  @ApiOperation({ summary: 'Approve adjustment' })
  async approve(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: ITokenPayload) {
    return this.adjustmentsService.approve(id, user.sub);
  }

  @Post(':id/reject')
  @Permissions(PERMISSIONS.ADJUSTMENT_APPROVE)
  @ApiOperation({ summary: 'Reject adjustment' })
  async reject(@Param('id', ParseUUIDPipe) id: string) {
    return this.adjustmentsService.reject(id);
  }
}
