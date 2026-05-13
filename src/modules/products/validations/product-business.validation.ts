import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ProductEntity } from '../entities/product.entity';

@Injectable()
export class ProductBusinessValidation {
  validateExists(
    entity: ProductEntity | null,
  ): asserts entity is ProductEntity {
    if (!entity) {
      throw new NotFoundException('Produto não encontrado.');
    }
  }

  validateSkuAvailable(entity: ProductEntity | null): void {
    if (entity) {
      throw new ConflictException('Já existe um produto com este SKU.');
    }
  }

  validatePriceRange(minPrice?: number, maxPrice?: number): void {
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      throw new BadRequestException(
        'O preço mínimo não pode ser maior que o preço máximo.',
      );
    }
  }
}
