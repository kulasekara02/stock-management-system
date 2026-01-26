import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Warehouse } from './entities/warehouse.entity';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse)
    private readonly warehouseRepository: Repository<Warehouse>,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.warehouseRepository.createQueryBuilder('warehouse');

    if (search) {
      queryBuilder.where(
        'warehouse.code LIKE :search OR warehouse.name LIKE :search OR warehouse.city LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`warehouse.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<Warehouse | null> {
    const warehouse = await this.warehouseRepository.findOne({
      where: { id },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return warehouse;
  }

  async findByCode(code: string): Promise<Warehouse | null> {
    return this.warehouseRepository.findOne({
      where: { code },
    });
  }

  async create(createWarehouseDto: CreateWarehouseDto): Promise<Warehouse> {
    const existingCode = await this.findByCode(createWarehouseDto.code);

    if (existingCode) {
      throw new ConflictException('Warehouse code already exists');
    }

    const warehouse = this.warehouseRepository.create({
      ...createWarehouseDto,
      isActive: true,
    });

    return this.warehouseRepository.save(warehouse);
  }

  async update(id: string, updateWarehouseDto: UpdateWarehouseDto): Promise<Warehouse> {
    const warehouse = await this.findById(id);

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    if (updateWarehouseDto.code && updateWarehouseDto.code !== warehouse.code) {
      const existingCode = await this.findByCode(updateWarehouseDto.code);

      if (existingCode) {
        throw new ConflictException('Warehouse code already exists');
      }
    }

    Object.assign(warehouse, updateWarehouseDto);

    return this.warehouseRepository.save(warehouse);
  }

  async remove(id: string): Promise<void> {
    const warehouse = await this.findById(id);

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    await this.warehouseRepository.softDelete(id);
  }

  async getStockSummary(id: string): Promise<{
    totalItems: number;
    totalQuantity: number;
    totalValue: number;
    lowStockItems: number;
  }> {
    const warehouse = await this.findById(id);

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    // This would be implemented with stock_levels table
    // For now, return placeholder data
    return {
      totalItems: 0,
      totalQuantity: 0,
      totalValue: 0,
      lowStockItems: 0,
    };
  }
}
