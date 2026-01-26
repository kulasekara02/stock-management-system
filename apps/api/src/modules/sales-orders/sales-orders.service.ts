import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { SalesOrder } from './entities/sales-order.entity';
import { SalesOrderItem } from './entities/sales-order-item.entity';
import { CreateSODto } from './dto/create-so.dto';
import { DeliverDto } from './dto/deliver.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';
import { ItemsService } from '../items/items.service';
import { CustomersService } from '../customers/customers.service';
import { WarehousesService } from '../warehouses/warehouses.service';
import { InventoryService } from '../inventory/inventory.service';
import { SalesOrderStatus } from '@stock-management/shared';

@Injectable()
export class SalesOrdersService {
  constructor(
    @InjectRepository(SalesOrder)
    private readonly soRepository: Repository<SalesOrder>,
    @InjectRepository(SalesOrderItem)
    private readonly soItemRepository: Repository<SalesOrderItem>,
    private readonly itemsService: ItemsService,
    private readonly customersService: CustomersService,
    private readonly warehousesService: WarehousesService,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.soRepository
      .createQueryBuilder('so')
      .leftJoinAndSelect('so.customer', 'customer')
      .leftJoinAndSelect('so.warehouse', 'warehouse')
      .leftJoinAndSelect('so.items', 'items')
      .leftJoinAndSelect('items.item', 'item');

    if (search) {
      queryBuilder.where(
        'so.orderNumber LIKE :search OR customer.name LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`so.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<SalesOrder> {
    const so = await this.soRepository.findOne({
      where: { id },
      relations: ['customer', 'warehouse', 'items', 'items.item'],
    });

    if (!so) {
      throw new NotFoundException('Sales order not found');
    }

    return so;
  }

  async create(createSODto: CreateSODto, userId: string): Promise<SalesOrder> {
    await this.customersService.findById(createSODto.customerId);
    await this.warehousesService.findById(createSODto.warehouseId);

    const orderNumber = await this.generateOrderNumber();

    let subtotal = 0;
    let taxAmount = 0;

    const items: Partial<SalesOrderItem>[] = [];

    for (const itemDto of createSODto.items) {
      const item = await this.itemsService.findById(itemDto.itemId);

      const taxRate = itemDto.taxRate || 0;
      const discountPercent = itemDto.discountPercent || 0;
      const lineTotal = itemDto.quantity * itemDto.unitPrice;
      const discount = lineTotal * (discountPercent / 100);
      const tax = (lineTotal - discount) * (taxRate / 100);
      const totalPrice = lineTotal - discount + tax;

      subtotal += lineTotal - discount;
      taxAmount += tax;

      items.push({
        itemId: item!.id,
        quantity: itemDto.quantity,
        deliveredQuantity: 0,
        reservedQuantity: 0,
        unitPrice: itemDto.unitPrice,
        taxRate,
        discountPercent,
        totalPrice,
        notes: itemDto.notes,
      });
    }

    const so = this.soRepository.create({
      orderNumber,
      customerId: createSODto.customerId,
      warehouseId: createSODto.warehouseId,
      status: SalesOrderStatus.DRAFT,
      orderDate: new Date(),
      requiredDate: createSODto.requiredDate,
      subtotal,
      taxAmount,
      discountAmount: 0,
      shippingAmount: 0,
      totalAmount: subtotal + taxAmount,
      shippingAddress: createSODto.shippingAddress,
      notes: createSODto.notes,
      createdById: userId,
    });

    const savedSO = await this.soRepository.save(so);

    for (const item of items) {
      const soItem = this.soItemRepository.create({
        ...item,
        salesOrderId: savedSO.id,
      });
      await this.soItemRepository.save(soItem);
    }

    return this.findById(savedSO.id);
  }

  async update(id: string, updateDto: Partial<CreateSODto>): Promise<SalesOrder> {
    const so = await this.findById(id);

    if (so.status !== SalesOrderStatus.DRAFT) {
      throw new BadRequestException('Can only update draft sales orders');
    }

    if (updateDto.customerId) {
      await this.customersService.findById(updateDto.customerId);
      so.customerId = updateDto.customerId;
    }

    if (updateDto.warehouseId) {
      await this.warehousesService.findById(updateDto.warehouseId);
      so.warehouseId = updateDto.warehouseId;
    }

    if (updateDto.requiredDate) {
      so.requiredDate = updateDto.requiredDate;
    }

    if (updateDto.shippingAddress !== undefined) {
      so.shippingAddress = updateDto.shippingAddress;
    }

    if (updateDto.notes !== undefined) {
      so.notes = updateDto.notes;
    }

    await this.soRepository.save(so);

    return this.findById(id);
  }

  async submit(id: string): Promise<SalesOrder> {
    const so = await this.findById(id);

    if (so.status !== SalesOrderStatus.DRAFT) {
      throw new BadRequestException('Can only submit draft sales orders');
    }

    if (!so.items || so.items.length === 0) {
      throw new BadRequestException('Sales order must have at least one item');
    }

    so.status = SalesOrderStatus.PENDING;
    await this.soRepository.save(so);

    return this.findById(id);
  }

  async approve(id: string, userId: string): Promise<SalesOrder> {
    const so = await this.findById(id);

    if (so.status !== SalesOrderStatus.PENDING) {
      throw new BadRequestException('Can only approve pending sales orders');
    }

    // Reserve stock for all items
    for (const item of so.items) {
      await this.inventoryService.reserveStock(
        so.warehouseId,
        item.itemId,
        item.quantity,
      );
      item.reservedQuantity = item.quantity;
      await this.soItemRepository.save(item);
    }

    so.status = SalesOrderStatus.APPROVED;
    so.approvedById = userId;
    so.approvedAt = new Date();
    await this.soRepository.save(so);

    return this.findById(id);
  }

  async deliver(
    id: string,
    deliverDto: DeliverDto,
    userId: string,
  ): Promise<SalesOrder> {
    const so = await this.findById(id);

    if (
      so.status !== SalesOrderStatus.APPROVED &&
      so.status !== SalesOrderStatus.PARTIALLY_DELIVERED
    ) {
      throw new BadRequestException('Can only deliver for approved sales orders');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const itemDto of deliverDto.items) {
        const soItem = so.items.find((i) => i.id === itemDto.salesOrderItemId);

        if (!soItem) {
          throw new BadRequestException('Invalid sales order item');
        }

        const remainingQty = soItem.quantity - soItem.deliveredQuantity;
        if (itemDto.quantity > remainingQty) {
          throw new BadRequestException(
            `Cannot deliver more than remaining quantity (${remainingQty})`,
          );
        }

        soItem.deliveredQuantity += itemDto.quantity;
        soItem.reservedQuantity = Math.max(0, soItem.reservedQuantity - itemDto.quantity);
        await queryRunner.manager.save(soItem);

        // Create stock movement (stock out)
        await this.inventoryService.stockOut(
          {
            warehouseId: so.warehouseId,
            items: [
              {
                itemId: soItem.itemId,
                quantity: itemDto.quantity,
                batchNumber: itemDto.batchNumber,
              },
            ],
            reason: 'Sales delivery',
          },
          userId,
          'SALES_ORDER',
          so.id,
          so.orderNumber,
          queryRunner.manager,
        );
      }

      // Check if all items fully delivered
      const allItemsFullyDelivered = so.items.every(
        (item) => item.deliveredQuantity >= item.quantity,
      );

      so.status = allItemsFullyDelivered
        ? SalesOrderStatus.DELIVERED
        : SalesOrderStatus.PARTIALLY_DELIVERED;

      if (allItemsFullyDelivered) {
        so.shippingDate = new Date();
      }

      await queryRunner.manager.save(so);
      await queryRunner.commitTransaction();

      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cancel(id: string): Promise<SalesOrder> {
    const so = await this.findById(id);

    if (
      so.status === SalesOrderStatus.DELIVERED ||
      so.status === SalesOrderStatus.CLOSED ||
      so.status === SalesOrderStatus.CANCELLED
    ) {
      throw new BadRequestException('Cannot cancel this sales order');
    }

    // Release reserved stock
    if (so.status === SalesOrderStatus.APPROVED || so.status === SalesOrderStatus.PARTIALLY_DELIVERED) {
      for (const item of so.items) {
        if (item.reservedQuantity > 0) {
          await this.inventoryService.releaseStock(
            so.warehouseId,
            item.itemId,
            item.reservedQuantity,
          );
        }
      }
    }

    so.status = SalesOrderStatus.CANCELLED;
    await this.soRepository.save(so);

    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    const so = await this.findById(id);

    if (so.status !== SalesOrderStatus.DRAFT) {
      throw new BadRequestException('Can only delete draft sales orders');
    }

    await this.soItemRepository.delete({ salesOrderId: id });
    await this.soRepository.delete(id);
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const count = await this.soRepository.count({
      where: {},
    });

    const sequence = String(count + 1).padStart(5, '0');
    return `SO-${year}${month}-${sequence}`;
  }
}
