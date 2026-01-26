import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { StockTransfer } from './entities/transfer.entity';
import { StockTransferItem } from './entities/transfer-item.entity';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { ReceiveTransferDto } from './dto/receive-transfer.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';
import { InventoryService } from '../inventory/inventory.service';
import { StockTransferStatus } from '@stock-management/shared';

@Injectable()
export class TransfersService {
  constructor(
    @InjectRepository(StockTransfer)
    private readonly transferRepository: Repository<StockTransfer>,
    @InjectRepository(StockTransferItem)
    private readonly transferItemRepository: Repository<StockTransferItem>,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.transferRepository
      .createQueryBuilder('transfer')
      .leftJoinAndSelect('transfer.sourceWarehouse', 'sourceWarehouse')
      .leftJoinAndSelect('transfer.destinationWarehouse', 'destinationWarehouse')
      .leftJoinAndSelect('transfer.items', 'items')
      .leftJoinAndSelect('items.item', 'item');

    if (search) {
      queryBuilder.where('transfer.transferNumber LIKE :search', { search: `%${search}%` });
    }

    queryBuilder.orderBy(`transfer.${sortBy || 'createdAt'}`, sortOrder || 'DESC');

    const [items, totalItems] = await queryBuilder.skip(skip).take(take).getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<StockTransfer> {
    const transfer = await this.transferRepository.findOne({
      where: { id },
      relations: ['sourceWarehouse', 'destinationWarehouse', 'items', 'items.item'],
    });

    if (!transfer) {
      throw new NotFoundException('Transfer not found');
    }

    return transfer;
  }

  async create(dto: CreateTransferDto, userId: string): Promise<StockTransfer> {
    const transferNumber = await this.generateTransferNumber();

    const transfer = this.transferRepository.create({
      transferNumber,
      sourceWarehouseId: dto.sourceWarehouseId,
      destinationWarehouseId: dto.destinationWarehouseId,
      status: StockTransferStatus.DRAFT,
      requestedDate: new Date(),
      requestedById: userId,
      notes: dto.notes,
    });

    const savedTransfer = await this.transferRepository.save(transfer);

    for (const itemDto of dto.items) {
      const item = this.transferItemRepository.create({
        stockTransferId: savedTransfer.id,
        itemId: itemDto.itemId,
        quantity: itemDto.quantity,
        shippedQuantity: 0,
        receivedQuantity: 0,
        batchNumber: itemDto.batchNumber,
        notes: itemDto.notes,
      });
      await this.transferItemRepository.save(item);
    }

    return this.findById(savedTransfer.id);
  }

  async submit(id: string): Promise<StockTransfer> {
    const transfer = await this.findById(id);

    if (transfer.status !== StockTransferStatus.DRAFT) {
      throw new BadRequestException('Can only submit draft transfers');
    }

    transfer.status = StockTransferStatus.PENDING;
    await this.transferRepository.save(transfer);

    return this.findById(id);
  }

  async approve(id: string, userId: string): Promise<StockTransfer> {
    const transfer = await this.findById(id);

    if (transfer.status !== StockTransferStatus.PENDING) {
      throw new BadRequestException('Can only approve pending transfers');
    }

    transfer.status = StockTransferStatus.APPROVED;
    transfer.approvedById = userId;
    transfer.approvedAt = new Date();
    await this.transferRepository.save(transfer);

    return this.findById(id);
  }

  async ship(id: string, userId: string): Promise<StockTransfer> {
    const transfer = await this.findById(id);

    if (transfer.status !== StockTransferStatus.APPROVED) {
      throw new BadRequestException('Can only ship approved transfers');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const item of transfer.items) {
        await this.inventoryService.stockOut(
          {
            warehouseId: transfer.sourceWarehouseId,
            items: [{ itemId: item.itemId, quantity: item.quantity, batchNumber: item.batchNumber || undefined }],
          },
          userId,
          'TRANSFER',
          transfer.id,
          transfer.transferNumber,
          queryRunner.manager,
        );

        item.shippedQuantity = item.quantity;
        await queryRunner.manager.save(item);
      }

      transfer.status = StockTransferStatus.SHIPPED;
      transfer.shippedDate = new Date();
      transfer.shippedById = userId;
      await queryRunner.manager.save(transfer);

      await queryRunner.commitTransaction();
      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async receive(id: string, dto: ReceiveTransferDto, userId: string): Promise<StockTransfer> {
    const transfer = await this.findById(id);

    if (transfer.status !== StockTransferStatus.SHIPPED && transfer.status !== StockTransferStatus.PARTIALLY_RECEIVED) {
      throw new BadRequestException('Can only receive shipped transfers');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const itemDto of dto.items) {
        const transferItem = transfer.items.find((i) => i.id === itemDto.transferItemId);
        if (!transferItem) throw new BadRequestException('Invalid transfer item');

        await this.inventoryService.stockIn(
          {
            warehouseId: transfer.destinationWarehouseId,
            items: [{ itemId: transferItem.itemId, quantity: itemDto.quantity, unitCost: 0, batchNumber: transferItem.batchNumber || undefined }],
          },
          userId,
          'TRANSFER',
          transfer.id,
          transfer.transferNumber,
          queryRunner.manager,
        );

        transferItem.receivedQuantity += itemDto.quantity;
        await queryRunner.manager.save(transferItem);
      }

      const allReceived = transfer.items.every((i) => i.receivedQuantity >= i.shippedQuantity);
      transfer.status = allReceived ? StockTransferStatus.RECEIVED : StockTransferStatus.PARTIALLY_RECEIVED;
      transfer.receivedDate = allReceived ? new Date() : null;
      transfer.receivedById = userId;
      await queryRunner.manager.save(transfer);

      await queryRunner.commitTransaction();
      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cancel(id: string): Promise<StockTransfer> {
    const transfer = await this.findById(id);

    if (transfer.status === StockTransferStatus.RECEIVED || transfer.status === StockTransferStatus.CANCELLED) {
      throw new BadRequestException('Cannot cancel this transfer');
    }

    transfer.status = StockTransferStatus.CANCELLED;
    await this.transferRepository.save(transfer);

    return this.findById(id);
  }

  private async generateTransferNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const count = await this.transferRepository.count();
    return `TR-${year}${month}-${String(count + 1).padStart(5, '0')}`;
  }
}
