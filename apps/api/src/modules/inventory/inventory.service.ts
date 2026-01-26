import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager, LessThan, MoreThan } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { StockLevel } from './entities/stock-level.entity';
import { StockMovement } from './entities/stock-movement.entity';
import { StockBatch } from './entities/stock-batch.entity';
import { StockInDto } from './dto/stock-in.dto';
import { StockOutDto } from './dto/stock-out.dto';
import { OpeningStockDto } from './dto/opening-stock.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';
import {
  StockMovementType,
  StockMovementDirection,
  StockMovementReferenceType,
  StockBatchStatus,
} from '@stock-management/shared';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(StockLevel)
    private readonly stockLevelRepository: Repository<StockLevel>,
    @InjectRepository(StockMovement)
    private readonly stockMovementRepository: Repository<StockMovement>,
    @InjectRepository(StockBatch)
    private readonly stockBatchRepository: Repository<StockBatch>,
  ) {}

  async getStockLevels(paginationDto: PaginationDto) {
    const { skip, take, search } = paginationDto;

    const queryBuilder = this.stockLevelRepository
      .createQueryBuilder('sl')
      .leftJoinAndSelect('sl.item', 'item')
      .leftJoinAndSelect('sl.warehouse', 'warehouse');

    if (search) {
      queryBuilder.where(
        'item.sku LIKE :search OR item.name LIKE :search OR warehouse.name LIKE :search',
        { search: `%${search}%` },
      );
    }

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async getStockLevel(warehouseId: string, itemId: string): Promise<StockLevel | null> {
    return this.stockLevelRepository.findOne({
      where: { warehouseId, itemId },
      relations: ['item', 'warehouse'],
    });
  }

  async getMovements(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.stockMovementRepository
      .createQueryBuilder('sm')
      .leftJoinAndSelect('sm.item', 'item')
      .leftJoinAndSelect('sm.warehouse', 'warehouse');

    if (search) {
      queryBuilder.where(
        'sm.movementNumber LIKE :search OR item.sku LIKE :search OR item.name LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`sm.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async getBatches(warehouseId: string, itemId: string): Promise<StockBatch[]> {
    return this.stockBatchRepository.find({
      where: { warehouseId, itemId },
      order: { receivedDate: 'ASC' },
    });
  }

  async getLowStockItems(warehouseId?: string) {
    const queryBuilder = this.stockLevelRepository
      .createQueryBuilder('sl')
      .leftJoinAndSelect('sl.item', 'item')
      .leftJoinAndSelect('sl.warehouse', 'warehouse')
      .where('sl.quantity <= item.reorderPoint');

    if (warehouseId) {
      queryBuilder.andWhere('sl.warehouseId = :warehouseId', { warehouseId });
    }

    return queryBuilder.getMany();
  }

  async getExpiringItems(warehouseId?: string, days: number = 30) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);

    const queryBuilder = this.stockBatchRepository
      .createQueryBuilder('sb')
      .leftJoinAndSelect('sb.item', 'item')
      .leftJoinAndSelect('sb.warehouse', 'warehouse')
      .where('sb.expiryDate <= :expiryDate', { expiryDate })
      .andWhere('sb.quantity > 0')
      .andWhere('sb.status = :status', { status: StockBatchStatus.AVAILABLE });

    if (warehouseId) {
      queryBuilder.andWhere('sb.warehouseId = :warehouseId', { warehouseId });
    }

    return queryBuilder.getMany();
  }

  async stockIn(
    stockInDto: StockInDto,
    userId: string,
    referenceType: StockMovementReferenceType = 'MANUAL',
    referenceId?: string,
    referenceNumber?: string,
    entityManager?: EntityManager,
  ): Promise<StockMovement[]> {
    const manager = entityManager || this.stockMovementRepository.manager;
    const movements: StockMovement[] = [];

    for (const itemDto of stockInDto.items) {
      // Update or create stock level
      let stockLevel = await manager.findOne(StockLevel, {
        where: { warehouseId: stockInDto.warehouseId, itemId: itemDto.itemId },
      });

      if (!stockLevel) {
        stockLevel = manager.create(StockLevel, {
          warehouseId: stockInDto.warehouseId,
          itemId: itemDto.itemId,
          quantity: 0,
          reservedQuantity: 0,
          availableQuantity: 0,
        });
      }

      stockLevel.quantity += itemDto.quantity;
      stockLevel.availableQuantity = stockLevel.quantity - stockLevel.reservedQuantity;
      stockLevel.lastMovementAt = new Date();
      await manager.save(stockLevel);

      // Create batch if batch tracked
      if (itemDto.batchNumber) {
        let batch = await manager.findOne(StockBatch, {
          where: {
            warehouseId: stockInDto.warehouseId,
            itemId: itemDto.itemId,
            batchNumber: itemDto.batchNumber,
          },
        });

        if (!batch) {
          batch = manager.create(StockBatch, {
            warehouseId: stockInDto.warehouseId,
            itemId: itemDto.itemId,
            batchNumber: itemDto.batchNumber,
            quantity: 0,
            reservedQuantity: 0,
            availableQuantity: 0,
            expiryDate: itemDto.expiryDate,
            receivedDate: new Date(),
            status: StockBatchStatus.AVAILABLE,
          });
        }

        batch.quantity += itemDto.quantity;
        batch.availableQuantity = batch.quantity - batch.reservedQuantity;
        await manager.save(batch);
      }

      // Create stock movement
      const movement = manager.create(StockMovement, {
        movementNumber: await this.generateMovementNumber(),
        itemId: itemDto.itemId,
        warehouseId: stockInDto.warehouseId,
        type: StockMovementType.IN,
        direction: StockMovementDirection.IN,
        quantity: itemDto.quantity,
        unitCost: itemDto.unitCost,
        totalCost: itemDto.quantity * itemDto.unitCost,
        batchNumber: itemDto.batchNumber,
        referenceType,
        referenceId,
        referenceNumber,
        notes: itemDto.notes,
        createdById: userId,
      });

      const savedMovement = await manager.save(movement);
      movements.push(savedMovement);
    }

    return movements;
  }

  async stockOut(
    stockOutDto: StockOutDto,
    userId: string,
    referenceType: StockMovementReferenceType = 'MANUAL',
    referenceId?: string,
    referenceNumber?: string,
    entityManager?: EntityManager,
  ): Promise<StockMovement[]> {
    const manager = entityManager || this.stockMovementRepository.manager;
    const movements: StockMovement[] = [];

    for (const itemDto of stockOutDto.items) {
      // Check stock level
      const stockLevel = await manager.findOne(StockLevel, {
        where: { warehouseId: stockOutDto.warehouseId, itemId: itemDto.itemId },
      });

      if (!stockLevel || stockLevel.availableQuantity < itemDto.quantity) {
        throw new BadRequestException(
          `Insufficient stock for item ${itemDto.itemId}`,
        );
      }

      // Get unit cost from batch or calculate average
      let unitCost = 0;

      // If batch specified, use batch
      if (itemDto.batchNumber) {
        const batch = await manager.findOne(StockBatch, {
          where: {
            warehouseId: stockOutDto.warehouseId,
            itemId: itemDto.itemId,
            batchNumber: itemDto.batchNumber,
          },
        });

        if (!batch || batch.availableQuantity < itemDto.quantity) {
          throw new BadRequestException(
            `Insufficient batch stock for item ${itemDto.itemId}`,
          );
        }

        batch.quantity -= itemDto.quantity;
        batch.availableQuantity = batch.quantity - batch.reservedQuantity;
        await manager.save(batch);
      } else {
        // FIFO - deduct from oldest batches first
        const batches = await manager.find(StockBatch, {
          where: {
            warehouseId: stockOutDto.warehouseId,
            itemId: itemDto.itemId,
            status: StockBatchStatus.AVAILABLE,
          },
          order: { receivedDate: 'ASC' },
        });

        let remainingQty = itemDto.quantity;
        for (const batch of batches) {
          if (remainingQty <= 0) break;

          const deductQty = Math.min(remainingQty, batch.availableQuantity);
          batch.quantity -= deductQty;
          batch.availableQuantity = batch.quantity - batch.reservedQuantity;
          await manager.save(batch);
          remainingQty -= deductQty;
        }
      }

      // Update stock level
      stockLevel.quantity -= itemDto.quantity;
      stockLevel.availableQuantity = stockLevel.quantity - stockLevel.reservedQuantity;
      stockLevel.lastMovementAt = new Date();
      await manager.save(stockLevel);

      // Create stock movement
      const movement = manager.create(StockMovement, {
        movementNumber: await this.generateMovementNumber(),
        itemId: itemDto.itemId,
        warehouseId: stockOutDto.warehouseId,
        type: StockMovementType.OUT,
        direction: StockMovementDirection.OUT,
        quantity: itemDto.quantity,
        unitCost,
        totalCost: itemDto.quantity * unitCost,
        batchNumber: itemDto.batchNumber,
        referenceType,
        referenceId,
        referenceNumber,
        reason: stockOutDto.reason,
        notes: itemDto.notes,
        createdById: userId,
      });

      const savedMovement = await manager.save(movement);
      movements.push(savedMovement);
    }

    return movements;
  }

  async setOpeningStock(
    openingStockDto: OpeningStockDto,
    userId: string,
  ): Promise<StockMovement[]> {
    const movements: StockMovement[] = [];

    for (const itemDto of openingStockDto.items) {
      // Check if stock already exists
      const existingLevel = await this.stockLevelRepository.findOne({
        where: {
          warehouseId: openingStockDto.warehouseId,
          itemId: itemDto.itemId,
        },
      });

      if (existingLevel && existingLevel.quantity > 0) {
        throw new BadRequestException(
          `Stock already exists for item ${itemDto.itemId}. Use stock adjustment instead.`,
        );
      }

      // Create or update stock level
      let stockLevel = existingLevel;
      if (!stockLevel) {
        stockLevel = this.stockLevelRepository.create({
          warehouseId: openingStockDto.warehouseId,
          itemId: itemDto.itemId,
          quantity: 0,
          reservedQuantity: 0,
          availableQuantity: 0,
        });
      }

      stockLevel.quantity = itemDto.quantity;
      stockLevel.availableQuantity = itemDto.quantity;
      stockLevel.lastMovementAt = new Date();
      await this.stockLevelRepository.save(stockLevel);

      // Create batch if provided
      if (itemDto.batchNumber) {
        const batch = this.stockBatchRepository.create({
          warehouseId: openingStockDto.warehouseId,
          itemId: itemDto.itemId,
          batchNumber: itemDto.batchNumber,
          quantity: itemDto.quantity,
          reservedQuantity: 0,
          availableQuantity: itemDto.quantity,
          expiryDate: itemDto.expiryDate,
          receivedDate: openingStockDto.effectiveDate || new Date(),
          status: StockBatchStatus.AVAILABLE,
        });
        await this.stockBatchRepository.save(batch);
      }

      // Create opening movement
      const movement = this.stockMovementRepository.create({
        movementNumber: await this.generateMovementNumber(),
        itemId: itemDto.itemId,
        warehouseId: openingStockDto.warehouseId,
        type: StockMovementType.OPENING,
        direction: StockMovementDirection.IN,
        quantity: itemDto.quantity,
        unitCost: itemDto.unitCost,
        totalCost: itemDto.quantity * itemDto.unitCost,
        batchNumber: itemDto.batchNumber,
        referenceType: 'OPENING',
        notes: openingStockDto.notes,
        createdById: userId,
      });

      const savedMovement = await this.stockMovementRepository.save(movement);
      movements.push(savedMovement);
    }

    return movements;
  }

  async reserveStock(
    warehouseId: string,
    itemId: string,
    quantity: number,
  ): Promise<void> {
    const stockLevel = await this.stockLevelRepository.findOne({
      where: { warehouseId, itemId },
    });

    if (!stockLevel || stockLevel.availableQuantity < quantity) {
      throw new BadRequestException('Insufficient stock to reserve');
    }

    stockLevel.reservedQuantity += quantity;
    stockLevel.availableQuantity = stockLevel.quantity - stockLevel.reservedQuantity;
    await this.stockLevelRepository.save(stockLevel);
  }

  async releaseStock(
    warehouseId: string,
    itemId: string,
    quantity: number,
  ): Promise<void> {
    const stockLevel = await this.stockLevelRepository.findOne({
      where: { warehouseId, itemId },
    });

    if (!stockLevel) {
      throw new BadRequestException('Stock level not found');
    }

    stockLevel.reservedQuantity = Math.max(0, stockLevel.reservedQuantity - quantity);
    stockLevel.availableQuantity = stockLevel.quantity - stockLevel.reservedQuantity;
    await this.stockLevelRepository.save(stockLevel);
  }

  private async generateMovementNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();

    return `MV-${year}${month}${day}-${random}`;
  }
}
