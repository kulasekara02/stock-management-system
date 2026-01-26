import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Item } from './entities/item.entity';
import { Category } from './entities/category.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemRepository: Repository<Item>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findAll(paginationDto: PaginationDto) {
    const { skip, take, search, sortBy, sortOrder } = paginationDto;

    const queryBuilder = this.itemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category');

    if (search) {
      queryBuilder.where(
        'item.sku LIKE :search OR item.name LIKE :search OR item.barcode LIKE :search',
        { search: `%${search}%` },
      );
    }

    const orderField = sortBy || 'createdAt';
    const order = sortOrder || 'DESC';
    queryBuilder.orderBy(`item.${orderField}`, order);

    const [items, totalItems] = await queryBuilder
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async findById(id: string): Promise<Item | null> {
    const item = await this.itemRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    return item;
  }

  async findBySku(sku: string): Promise<Item | null> {
    const item = await this.itemRepository.findOne({
      where: { sku },
      relations: ['category'],
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    return item;
  }

  async search(query: string): Promise<Item[]> {
    return this.itemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .where('item.sku LIKE :query OR item.barcode LIKE :query OR item.name LIKE :query', {
        query: `%${query}%`,
      })
      .take(20)
      .getMany();
  }

  async create(createItemDto: CreateItemDto): Promise<Item> {
    const existingSku = await this.itemRepository.findOne({
      where: { sku: createItemDto.sku },
    });

    if (existingSku) {
      throw new ConflictException('SKU already exists');
    }

    if (createItemDto.barcode) {
      const existingBarcode = await this.itemRepository.findOne({
        where: { barcode: createItemDto.barcode },
      });

      if (existingBarcode) {
        throw new ConflictException('Barcode already exists');
      }
    }

    let category: Category | null = null;
    if (createItemDto.categoryId) {
      category = await this.categoryRepository.findOne({
        where: { id: createItemDto.categoryId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    const item = this.itemRepository.create({
      ...createItemDto,
      category: category || undefined,
      isActive: true,
    });

    return this.itemRepository.save(item);
  }

  async update(id: string, updateItemDto: UpdateItemDto): Promise<Item> {
    const item = await this.findById(id);

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    if (updateItemDto.sku && updateItemDto.sku !== item.sku) {
      const existingSku = await this.itemRepository.findOne({
        where: { sku: updateItemDto.sku },
      });

      if (existingSku) {
        throw new ConflictException('SKU already exists');
      }
    }

    if (updateItemDto.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: updateItemDto.categoryId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      item.category = category;
    }

    Object.assign(item, updateItemDto);

    return this.itemRepository.save(item);
  }

  async remove(id: string): Promise<void> {
    const item = await this.findById(id);

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    await this.itemRepository.softDelete(id);
  }

  async findAllCategories(): Promise<Category[]> {
    return this.categoryRepository.find({
      relations: ['parent', 'children'],
      order: { name: 'ASC' },
    });
  }

  async createCategory(data: {
    name: string;
    description?: string;
    parentId?: string;
  }): Promise<Category> {
    let parent: Category | null = null;
    let level = 0;
    let path = '';

    if (data.parentId) {
      parent = await this.categoryRepository.findOne({
        where: { id: data.parentId },
      });

      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }

      level = parent.level + 1;
      path = `${parent.path}/${data.name}`;
    } else {
      path = data.name;
    }

    const category = this.categoryRepository.create({
      name: data.name,
      description: data.description,
      parent: parent || undefined,
      level,
      path,
      isActive: true,
    });

    return this.categoryRepository.save(category);
  }
}
