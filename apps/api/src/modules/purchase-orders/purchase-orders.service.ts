import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { PurchaseOrder } from './entities/purchase-order.entity';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity';
import { CreatePODto } from './dto/create-po.dto';
import { ReceiveGoodsDto } from './dto/receive-goods.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';
import { ItemsService } from '../items/items.service';
import { SuppliersService } from '../suppliers/suppliers.service';
import { WarehousesService } from '../warehouses/warehouses.service';
import { InventoryService } from '../inventory/inventory.service';
import { PurchaseOrderStatus } from '@stock-management/shared';

@Injectable()
export class PurchaseOrdersService {
  constructor(
    @InjectRepository(PurchaseOrder)
    private readonly poRepository: Repository<PurchaseOrder>,
    @InjectRepository(PurchaseOrderItem)
    private readonly poItemRepository: Repository<PurchaseOrderItem>,
    private readonly itemsService: ItemsService,
    private readonly suppliersService: SuppliersService,
    private readonly warehousesService: WarehousesService,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.poRepository
      .createQueryBuilder('po')
      .leftJoinAndSelect('po.supplier', 'supplier')
      .leftJoinAndSelect('po.warehouse', 'warehouse')
      .leftJoinAndSelect('po.items', 'items')
      .leftJoinAndSelect('items.item', 'item');

    if (search) {
      queryBuilder.where(
        'po.orderNumber LIKE :search OR supplier.name LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`po.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<PurchaseOrder> {
    const po = await this.poRepository.findOne({
      where: { id },
      relations: ['supplier', 'warehouse', 'items', 'items.item'],
    });

    if (!po) {
      throw new NotFoundException('Purchase order not found');
    }

    return po;
  }

  async create(createPODto: CreatePODto, userId: string): Promise<PurchaseOrder> {
    await this.suppliersService.findById(createPODto.supplierId);
    await this.warehousesService.findById(createPODto.warehouseId);

    const orderNumber = await this.generateOrderNumber();

    let subtotal = 0;
    let taxAmount = 0;

    const items: Partial<PurchaseOrderItem>[] = [];

    for (const itemDto of createPODto.items) {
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
        receivedQuantity: 0,
        unitPrice: itemDto.unitPrice,
        taxRate,
        discountPercent,
        totalPrice,
        notes: itemDto.notes,
      });
    }

    const po = this.poRepository.create({
      orderNumber,
      supplierId: createPODto.supplierId,
      warehouseId: createPODto.warehouseId,
      status: PurchaseOrderStatus.DRAFT,
      orderDate: new Date(),
      expectedDeliveryDate: createPODto.expectedDeliveryDate,
      subtotal,
      taxAmount,
      discountAmount: 0,
      totalAmount: subtotal + taxAmount,
      notes: createPODto.notes,
      createdById: userId,
    });

    const savedPO = await this.poRepository.save(po);

    for (const item of items) {
      const poItem = this.poItemRepository.create({
        ...item,
        purchaseOrderId: savedPO.id,
      });
      await this.poItemRepository.save(poItem);
    }

    return this.findById(savedPO.id);
  }

  async update(id: string, updateDto: Partial<CreatePODto>): Promise<PurchaseOrder> {
    const po = await this.findById(id);

    if (po.status !== PurchaseOrderStatus.DRAFT) {
      throw new BadRequestException('Can only update draft purchase orders');
    }

    if (updateDto.supplierId) {
      await this.suppliersService.findById(updateDto.supplierId);
      po.supplierId = updateDto.supplierId;
    }

    if (updateDto.warehouseId) {
      await this.warehousesService.findById(updateDto.warehouseId);
      po.warehouseId = updateDto.warehouseId;
    }

    if (updateDto.expectedDeliveryDate) {
      po.expectedDeliveryDate = updateDto.expectedDeliveryDate;
    }

    if (updateDto.notes !== undefined) {
      po.notes = updateDto.notes;
    }

    await this.poRepository.save(po);

    return this.findById(id);
  }

  async submit(id: string): Promise<PurchaseOrder> {
    const po = await this.findById(id);

    if (po.status !== PurchaseOrderStatus.DRAFT) {
      throw new BadRequestException('Can only submit draft purchase orders');
    }

    if (!po.items || po.items.length === 0) {
      throw new BadRequestException('Purchase order must have at least one item');
    }

    po.status = PurchaseOrderStatus.PENDING;
    await this.poRepository.save(po);

    return this.findById(id);
  }

  async approve(id: string, userId: string): Promise<PurchaseOrder> {
    const po = await this.findById(id);

    if (po.status !== PurchaseOrderStatus.PENDING) {
      throw new BadRequestException('Can only approve pending purchase orders');
    }

    po.status = PurchaseOrderStatus.APPROVED;
    po.approvedById = userId;
    po.approvedAt = new Date();
    await this.poRepository.save(po);

    return this.findById(id);
  }

  async receiveGoods(
    id: string,
    receiveGoodsDto: ReceiveGoodsDto,
    userId: string,
  ): Promise<PurchaseOrder> {
    const po = await this.findById(id);

    if (
      po.status !== PurchaseOrderStatus.APPROVED &&
      po.status !== PurchaseOrderStatus.PARTIALLY_RECEIVED
    ) {
      throw new BadRequestException('Can only receive goods for approved purchase orders');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let allReceived = true;

      for (const itemDto of receiveGoodsDto.items) {
        const poItem = po.items.find((i) => i.id === itemDto.purchaseOrderItemId);

        if (!poItem) {
          throw new BadRequestException('Invalid purchase order item');
        }

        const remainingQty = poItem.quantity - poItem.receivedQuantity;
        if (itemDto.quantity > remainingQty) {
          throw new BadRequestException(
            `Cannot receive more than remaining quantity (${remainingQty})`,
          );
        }

        poItem.receivedQuantity += itemDto.quantity;
        await queryRunner.manager.save(poItem);

        // Create stock movement
        await this.inventoryService.stockIn(
          {
            warehouseId: po.warehouseId,
            items: [
              {
                itemId: poItem.itemId,
                quantity: itemDto.quantity,
                unitCost: poItem.unitPrice,
                batchNumber: itemDto.batchNumber,
                expiryDate: itemDto.expiryDate,
              },
            ],
          },
          userId,
          'PURCHASE_ORDER',
          po.id,
          po.orderNumber,
          queryRunner.manager,
        );

        if (poItem.receivedQuantity < poItem.quantity) {
          allReceived = false;
        }
      }

      // Check if all items fully received
      const allItemsFullyReceived = po.items.every(
        (item) => item.receivedQuantity >= item.quantity,
      );

      po.status = allItemsFullyReceived
        ? PurchaseOrderStatus.RECEIVED
        : PurchaseOrderStatus.PARTIALLY_RECEIVED;

      await queryRunner.manager.save(po);
      await queryRunner.commitTransaction();

      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async cancel(id: string): Promise<PurchaseOrder> {
    const po = await this.findById(id);

    if (
      po.status === PurchaseOrderStatus.RECEIVED ||
      po.status === PurchaseOrderStatus.CLOSED ||
      po.status === PurchaseOrderStatus.CANCELLED
    ) {
      throw new BadRequestException('Cannot cancel this purchase order');
    }

    po.status = PurchaseOrderStatus.CANCELLED;
    await this.poRepository.save(po);

    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    const po = await this.findById(id);

    if (po.status !== PurchaseOrderStatus.DRAFT) {
      throw new BadRequestException('Can only delete draft purchase orders');
    }

    await this.poItemRepository.delete({ purchaseOrderId: id });
    await this.poRepository.delete(id);
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const count = await this.poRepository.count({
      where: {},
    });

    const sequence = String(count + 1).padStart(5, '0');
    return `PO-${year}${month}-${sequence}`;
  }
}
