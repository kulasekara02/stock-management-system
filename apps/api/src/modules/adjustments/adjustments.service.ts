import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { StockAdjustment } from './entities/adjustment.entity';
import { StockAdjustmentItem } from './entities/adjustment-item.entity';
import { CreateAdjustmentDto } from './dto/create-adjustment.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';
import { InventoryService } from '../inventory/inventory.service';
import { StockAdjustmentStatus, StockAdjustmentType } from '@stock-management/shared';

@Injectable()
export class AdjustmentsService {
  constructor(
    @InjectRepository(StockAdjustment)
    private readonly adjustmentRepository: Repository<StockAdjustment>,
    @InjectRepository(StockAdjustmentItem)
    private readonly adjustmentItemRepository: Repository<StockAdjustmentItem>,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.adjustmentRepository
      .createQueryBuilder('adj')
      .leftJoinAndSelect('adj.warehouse', 'warehouse')
      .leftJoinAndSelect('adj.items', 'items')
      .leftJoinAndSelect('items.item', 'item');

    queryBuilder.orderBy(`adj.${sortBy || 'createdAt'}`, sortOrder || 'DESC');

    const [items, totalItems] = await queryBuilder.skip(skip).take(take).getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<StockAdjustment> {
    const adjustment = await this.adjustmentRepository.findOne({
      where: { id },
      relations: ['warehouse', 'items', 'items.item'],
    });

    if (!adjustment) throw new NotFoundException('Adjustment not found');
    return adjustment;
  }

  async create(dto: CreateAdjustmentDto, userId: string): Promise<StockAdjustment> {
    const adjustmentNumber = await this.generateAdjustmentNumber();

    let hasPositive = false;
    let hasNegative = false;

    const adjustment = this.adjustmentRepository.create({
      adjustmentNumber,
      warehouseId: dto.warehouseId,
      status: StockAdjustmentStatus.DRAFT,
      reason: dto.reason,
      adjustmentDate: new Date(),
      notes: dto.notes,
      createdById: userId,
    });

    const savedAdjustment = await this.adjustmentRepository.save(adjustment);

    for (const itemDto of dto.items) {
      const stockLevel = await this.inventoryService.getStockLevel(dto.warehouseId, itemDto.itemId);
      const currentQty = stockLevel?.quantity || 0;
      const variance = itemDto.adjustedQuantity - currentQty;

      if (variance > 0) hasPositive = true;
      if (variance < 0) hasNegative = true;

      const item = this.adjustmentItemRepository.create({
        stockAdjustmentId: savedAdjustment.id,
        itemId: itemDto.itemId,
        currentQuantity: currentQty,
        adjustedQuantity: itemDto.adjustedQuantity,
        varianceQuantity: variance,
        batchNumber: itemDto.batchNumber,
        unitCost: 0,
        totalCost: 0,
        notes: itemDto.notes,
      });
      await this.adjustmentItemRepository.save(item);
    }

    savedAdjustment.type = hasPositive && hasNegative ? StockAdjustmentType.MIXED :
      hasPositive ? StockAdjustmentType.POSITIVE : StockAdjustmentType.NEGATIVE;
    await this.adjustmentRepository.save(savedAdjustment);

    return this.findById(savedAdjustment.id);
  }

  async submit(id: string): Promise<StockAdjustment> {
    const adjustment = await this.findById(id);
    if (adjustment.status !== StockAdjustmentStatus.DRAFT)
      throw new BadRequestException('Can only submit draft adjustments');

    adjustment.status = StockAdjustmentStatus.PENDING;
    await this.adjustmentRepository.save(adjustment);
    return this.findById(id);
  }

  async approve(id: string, userId: string): Promise<StockAdjustment> {
    const adjustment = await this.findById(id);
    if (adjustment.status !== StockAdjustmentStatus.PENDING)
      throw new BadRequestException('Can only approve pending adjustments');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const item of adjustment.items) {
        if (item.varianceQuantity > 0) {
          await this.inventoryService.stockIn(
            { warehouseId: adjustment.warehouseId, items: [{ itemId: item.itemId, quantity: item.varianceQuantity, unitCost: item.unitCost, batchNumber: item.batchNumber || undefined }] },
            userId, 'ADJUSTMENT', adjustment.id, adjustment.adjustmentNumber, queryRunner.manager,
          );
        } else if (item.varianceQuantity < 0) {
          await this.inventoryService.stockOut(
            { warehouseId: adjustment.warehouseId, items: [{ itemId: item.itemId, quantity: Math.abs(item.varianceQuantity), batchNumber: item.batchNumber || undefined }], reason: adjustment.reason },
            userId, 'ADJUSTMENT', adjustment.id, adjustment.adjustmentNumber, queryRunner.manager,
          );
        }
      }

      adjustment.status = StockAdjustmentStatus.APPROVED;
      adjustment.approvedById = userId;
      adjustment.approvedAt = new Date();
      await queryRunner.manager.save(adjustment);

      await queryRunner.commitTransaction();
      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async reject(id: string): Promise<StockAdjustment> {
    const adjustment = await this.findById(id);
    if (adjustment.status !== StockAdjustmentStatus.PENDING)
      throw new BadRequestException('Can only reject pending adjustments');

    adjustment.status = StockAdjustmentStatus.REJECTED;
    await this.adjustmentRepository.save(adjustment);
    return this.findById(id);
  }

  private async generateAdjustmentNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const count = await this.adjustmentRepository.count();
    return `ADJ-${year}${month}-${String(count + 1).padStart(5, '0')}`;
  }
}
