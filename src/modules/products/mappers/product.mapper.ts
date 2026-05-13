import { ProductEntity } from '../entities/product.entity';
import {
  ProductResponseDto,
  ProductPaginatedResponseDto,
} from '../dtos/response/product-response.dto';

export class ProductMapper {
  static toResponse(entity: ProductEntity): ProductResponseDto {
    const response = new ProductResponseDto();

    response.id = entity.id;
    response.name = entity.name;
    response.sku = entity.sku;
    response.description = entity.description;
    response.price =
      typeof entity.price === 'string'
        ? parseFloat(entity.price)
        : entity.price;
    response.quantity = entity.quantity;
    response.isActive = entity.isActive;
    response.createdAt = entity.createdAt;
    response.updatedAt = entity.updatedAt;

    return response;
  }

  static toResponseList(entities: ProductEntity[]): ProductResponseDto[] {
    return entities.map((entity) => ProductMapper.toResponse(entity));
  }

  static toPaginatedResponse(params: {
    entities: ProductEntity[];
    total: number;
    page: number;
    limit: number;
  }): ProductPaginatedResponseDto {
    const { entities, total, page, limit } = params;

    const response = new ProductPaginatedResponseDto();

    response.data = ProductMapper.toResponseList(entities);
    response.total = total;
    response.page = page;
    response.limit = limit;
    response.totalPages = Math.ceil(total / limit);

    return response;
  }
}
