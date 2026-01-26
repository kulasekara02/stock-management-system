import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.customerRepository.createQueryBuilder('customer');

    if (search) {
      queryBuilder.where(
        'customer.code LIKE :search OR customer.name LIKE :search OR customer.email LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`customer.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<Customer | null> {
    const customer = await this.customerRepository.findOne({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async findByCode(code: string): Promise<Customer | null> {
    return this.customerRepository.findOne({
      where: { code },
    });
  }

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    const existingCode = await this.findByCode(createCustomerDto.code);

    if (existingCode) {
      throw new ConflictException('Customer code already exists');
    }

    const customer = this.customerRepository.create({
      ...createCustomerDto,
      currentBalance: 0,
      isActive: true,
    });

    return this.customerRepository.save(customer);
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.findById(id);

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    if (updateCustomerDto.code && updateCustomerDto.code !== customer.code) {
      const existingCode = await this.findByCode(updateCustomerDto.code);

      if (existingCode) {
        throw new ConflictException('Customer code already exists');
      }
    }

    Object.assign(customer, updateCustomerDto);

    return this.customerRepository.save(customer);
  }

  async remove(id: string): Promise<void> {
    const customer = await this.findById(id);

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    await this.customerRepository.softDelete(id);
  }
}
