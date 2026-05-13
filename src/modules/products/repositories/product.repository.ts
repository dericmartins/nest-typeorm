import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductEntity } from '../entities/product.entity';
import {
  FindProductFilters,
  ProductRepositoryContract,
} from '../protocols/product-repository.contract';

@Injectable()
export class ProductRepository implements ProductRepositoryContract {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly repository: Repository<ProductEntity>,
  ) {}

  async create(data: Partial<ProductEntity>): Promise<ProductEntity> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async findMany(
    filters: FindProductFilters,
  ): Promise<[ProductEntity[], number]> {
    const {
      search,
      sku,
      isActive,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10,
    } = filters;

    const queryBuilder = this.repository
      .createQueryBuilder('product')
      .orderBy('product.created_at', 'DESC');

    if (search) {
      queryBuilder.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (sku) {
      queryBuilder.andWhere('product.sku = :sku', { sku });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('product.is_active = :isActive', { isActive });
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    const skip = (page - 1) * limit;

    queryBuilder.skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async findById(id: string): Promise<ProductEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findBySku(sku: string): Promise<ProductEntity | null> {
    return this.repository.findOne({ where: { sku } });
  }

  async findBySkuIgnoringId(
    sku: string,
    id: string,
  ): Promise<ProductEntity | null> {
    return this.repository
      .createQueryBuilder('product')
      .where('product.sku = :sku', { sku })
      .andWhere('product.id != :id', { id })
      .getOne();
  }

  async save(entity: ProductEntity): Promise<ProductEntity> {
    return this.repository.save(entity);
  }

  async softDelete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }
}
