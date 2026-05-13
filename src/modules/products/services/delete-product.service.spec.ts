import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { DeleteProductService } from './delete-product.service';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';
import { ProductEntity } from '../entities/product.entity';

const mockEntity = (): ProductEntity => {
  const entity = new ProductEntity();
  entity.id = 'uuid-1';
  entity.name = 'Camiseta Básica';
  entity.sku = 'CAM-BAS-001';
  entity.description = 'Descrição';
  entity.price = 49.9;
  entity.quantity = 100;
  entity.isActive = true;
  entity.createdAt = new Date('2026-01-01');
  entity.updatedAt = new Date('2026-01-01');
  entity.deletedAt = null;
  return entity;
};

describe('DeleteProductService', () => {
  let service: DeleteProductService;
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteProductService,
        {
          provide: ProductRepository,
          useValue: {
            findById: jest.fn(),
            softDelete: jest.fn(),
          },
        },
        ProductBusinessValidation,
      ],
    }).compile();

    service = module.get<DeleteProductService>(DeleteProductService);
    repository = module.get(ProductRepository);
  });

  it('deve executar soft delete com sucesso', async () => {
    const entity = mockEntity();
    repository.findById.mockResolvedValue(entity);
    repository.softDelete.mockResolvedValue(undefined);

    await service.execute('uuid-1');

    expect(repository.findById).toHaveBeenCalledWith('uuid-1');
    expect(repository.softDelete).toHaveBeenCalledWith('uuid-1');
  });

  it('deve lançar NotFoundException quando produto não existir', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.execute('uuid-inexistente')).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.softDelete).not.toHaveBeenCalled();
  });
});
