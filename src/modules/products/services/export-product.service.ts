import { Injectable } from '@nestjs/common';

import { FindProductRequestDto } from '../dtos/request/find-product-request.dto';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';

@Injectable()
export class ExportProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly productValidation: ProductBusinessValidation,
  ) {}

  async execute(filters: FindProductRequestDto): Promise<string> {
    this.productValidation.validatePriceRange(
      filters.minPrice,
      filters.maxPrice,
    );

    const [products] = await this.productRepository.findMany({
      ...filters,
      page: 1,
      limit: 10000,
    });

    const header = 'id,name,sku,price,quantity,isActive,createdAt';

    const rows = products.map((product) => {
      const price =
        typeof product.price === 'string'
          ? parseFloat(product.price)
          : product.price;

      const name = `"${product.name.replace(/"/g, '""')}"`;
      const sku = `"${product.sku.replace(/"/g, '""')}"`;

      return [
        product.id,
        name,
        sku,
        price,
        product.quantity,
        product.isActive,
        product.createdAt.toISOString(),
      ].join(',');
    });

    return [header, ...rows].join('\n');
  }
}
