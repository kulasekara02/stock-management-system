import {
  Controller,
  Get,
  Post,
  Put,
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

import { TransfersService } from './transfers.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { ReceiveTransferDto } from './dto/receive-transfer.dto';
import { PaginationDto } from '../../common/utils/pagination.util';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PERMISSIONS, ITokenPayload } from '@stock-management/shared';

@ApiTags('transfers')
@ApiBearerAuth('JWT-auth')
@Controller('transfers')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Get()
  @Permissions(PERMISSIONS.TRANSFER_READ)
  @ApiOperation({ summary: 'Get all transfers' })
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.transfersService.findAll(paginationDto);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.TRANSFER_READ)
  @ApiOperation({ summary: 'Get transfer by ID' })
  @ApiParam({ name: 'id', description: 'Transfer ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.transfersService.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.TRANSFER_CREATE)
  @ApiOperation({ summary: 'Create new transfer' })
  async create(
    @Body() createTransferDto: CreateTransferDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.transfersService.create(createTransferDto, user.sub);
  }

  @Post(':id/submit')
  @Permissions(PERMISSIONS.TRANSFER_UPDATE)
  @ApiOperation({ summary: 'Submit transfer for approval' })
  async submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.transfersService.submit(id);
  }

  @Post(':id/approve')
  @Permissions(PERMISSIONS.TRANSFER_APPROVE)
  @ApiOperation({ summary: 'Approve transfer' })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.transfersService.approve(id, user.sub);
  }

  @Post(':id/ship')
  @Permissions(PERMISSIONS.TRANSFER_SHIP)
  @ApiOperation({ summary: 'Ship transfer' })
  async ship(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.transfersService.ship(id, user.sub);
  }

  @Post(':id/receive')
  @Permissions(PERMISSIONS.TRANSFER_RECEIVE)
  @ApiOperation({ summary: 'Receive transfer' })
  async receive(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() receiveDto: ReceiveTransferDto,
    @CurrentUser() user: ITokenPayload,
  ) {
    return this.transfersService.receive(id, receiveDto, user.sub);
  }

  @Post(':id/cancel')
  @Permissions(PERMISSIONS.TRANSFER_UPDATE)
  @ApiOperation({ summary: 'Cancel transfer' })
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.transfersService.cancel(id);
  }
}
