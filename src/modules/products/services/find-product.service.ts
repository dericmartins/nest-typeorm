import { Injectable } from '@nestjs/common';

import { FindProductRequestDto } from '../dtos/request/find-product-request.dto';
import {
  ProductResponseDto,
  ProductPaginatedResponseDto,
} from '../dtos/response/product-response.dto';
import { ProductMapper } from '../mappers/product.mapper';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';

@Injectable()
export class FindProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly productValidation: ProductBusinessValidation,
  ) {}

  async execute(
    filters: FindProductRequestDto,
  ): Promise<ProductPaginatedResponseDto> {
    this.productValidation.validatePriceRange(
      filters.minPrice,
      filters.maxPrice,
    );

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;

    const [entities, total] = await this.productRepository.findMany({
      ...filters,
      page,
      limit,
    });

    return ProductMapper.toPaginatedResponse({
      entities,
      total,
      page,
      limit,
    });
  }

  async findOne(id: string): Promise<ProductResponseDto> {
    const product = await this.productRepository.findById(id);
    this.productValidation.validateExists(product);

    return ProductMapper.toResponse(product);
  }
}
