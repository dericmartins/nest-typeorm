import { ProductEntity } from '../entities/product.entity';

export interface FindProductFilters {
  search?: string;
  sku?: string;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface ProductRepositoryContract {
  create(data: Partial<ProductEntity>): Promise<ProductEntity>;
  findMany(filters: FindProductFilters): Promise<[ProductEntity[], number]>;
  findById(id: string): Promise<ProductEntity | null>;
  findBySku(sku: string): Promise<ProductEntity | null>;
  findBySkuIgnoringId(sku: string, id: string): Promise<ProductEntity | null>;
  save(entity: ProductEntity): Promise<ProductEntity>;
  softDelete(id: string): Promise<void>;
}
