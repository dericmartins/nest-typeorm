import { Injectable } from '@nestjs/common';

import { UpdateProductRequestDto } from '../dtos/request/update-product-request.dto';
import { ProductResponseDto } from '../dtos/response/product-response.dto';
import { ProductMapper } from '../mappers/product.mapper';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';

@Injectable()
export class UpdateProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly productValidation: ProductBusinessValidation,
  ) {}

  async execute(
    id: string,
    dto: UpdateProductRequestDto,
  ): Promise<ProductResponseDto> {
    const product = await this.productRepository.findById(id);
    this.productValidation.validateExists(product);

    if (dto.sku) {
      const existingWithSku = await this.productRepository.findBySkuIgnoringId(
        dto.sku,
        id,
      );
      this.productValidation.validateSkuAvailable(existingWithSku);
    }

    if (dto.name !== undefined) product.name = dto.name;
    if (dto.sku !== undefined) product.sku = dto.sku;
    if (dto.description !== undefined) product.description = dto.description ?? null;
    if (dto.price !== undefined) product.price = dto.price;
    if (dto.quantity !== undefined) product.quantity = dto.quantity;
    if (dto.isActive !== undefined) product.isActive = dto.isActive;

    const updatedProduct = await this.productRepository.save(product);

    return ProductMapper.toResponse(updatedProduct);
  }
}
