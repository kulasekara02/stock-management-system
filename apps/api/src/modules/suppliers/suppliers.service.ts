import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Supplier } from './entities/supplier.entity';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.supplierRepository.createQueryBuilder('supplier');

    if (search) {
      queryBuilder.where(
        'supplier.code LIKE :search OR supplier.name LIKE :search OR supplier.email LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`supplier.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<Supplier | null> {
    const supplier = await this.supplierRepository.findOne({
      where: { id },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    return supplier;
  }

  async findByCode(code: string): Promise<Supplier | null> {
    return this.supplierRepository.findOne({
      where: { code },
    });
  }

  async create(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
    const existingCode = await this.findByCode(createSupplierDto.code);

    if (existingCode) {
      throw new ConflictException('Supplier code already exists');
    }

    const supplier = this.supplierRepository.create({
      ...createSupplierDto,
      isActive: true,
    });

    return this.supplierRepository.save(supplier);
  }

  async update(id: string, updateSupplierDto: UpdateSupplierDto): Promise<Supplier> {
    const supplier = await this.findById(id);

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    if (updateSupplierDto.code && updateSupplierDto.code !== supplier.code) {
      const existingCode = await this.findByCode(updateSupplierDto.code);

      if (existingCode) {
        throw new ConflictException('Supplier code already exists');
      }
    }

    Object.assign(supplier, updateSupplierDto);

    return this.supplierRepository.save(supplier);
  }

  async remove(id: string): Promise<void> {
    const supplier = await this.findById(id);

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    await this.supplierRepository.softDelete(id);
  }
}
