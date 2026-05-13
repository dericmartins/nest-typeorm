import { Injectable } from '@nestjs/common';

import { SaveProductRequestDto } from '../dtos/request/save-product-request.dto';
import { ProductResponseDto } from '../dtos/response/product-response.dto';
import { ProductMapper } from '../mappers/product.mapper';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';

@Injectable()
export class SaveProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly productValidation: ProductBusinessValidation,
  ) {}

  async execute(dto: SaveProductRequestDto): Promise<ProductResponseDto> {
    const existingProduct = await this.productRepository.findBySku(dto.sku);
    this.productValidation.validateSkuAvailable(existingProduct);

    const product = await this.productRepository.create({
      name: dto.name,
      sku: dto.sku,
      description: dto.description ?? null,
      price: dto.price,
      quantity: dto.quantity,
      isActive: dto.isActive ?? true,
    });

    return ProductMapper.toResponse(product);
  }
}
