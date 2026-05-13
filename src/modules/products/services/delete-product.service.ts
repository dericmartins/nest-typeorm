import { Injectable } from '@nestjs/common';

import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';

@Injectable()
export class DeleteProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly productValidation: ProductBusinessValidation,
  ) {}

  async execute(id: string): Promise<void> {
    const product = await this.productRepository.findById(id);
    this.productValidation.validateExists(product);

    await this.productRepository.softDelete(id);
  }
}
