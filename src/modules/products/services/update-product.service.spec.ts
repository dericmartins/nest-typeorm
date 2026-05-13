import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';

import { UpdateProductService } from './update-product.service';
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

describe('UpdateProductService', () => {
  let service: UpdateProductService;
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateProductService,
        {
          provide: ProductRepository,
          useValue: {
            findById: jest.fn(),
            findBySkuIgnoringId: jest.fn(),
            save: jest.fn(),
          },
        },
        ProductBusinessValidation,
      ],
    }).compile();

    service = module.get<UpdateProductService>(UpdateProductService);
    repository = module.get(ProductRepository);
  });

  it('deve atualizar produto com sucesso', async () => {
    const entity = mockEntity();
    const updatedEntity = { ...entity, name: 'Camiseta Premium' } as ProductEntity;
    updatedEntity.createdAt = entity.createdAt;
    updatedEntity.updatedAt = entity.updatedAt;

    repository.findById.mockResolvedValue(entity);
    repository.save.mockResolvedValue(updatedEntity);

    const result = await service.execute('uuid-1', { name: 'Camiseta Premium' });

    expect(result.name).toBe('Camiseta Premium');
    expect(repository.save).toHaveBeenCalled();
  });

  it('deve lançar NotFoundException quando produto não existir', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(
      service.execute('uuid-inexistente', { name: 'Novo Nome' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('deve verificar duplicidade de SKU ao atualizar', async () => {
    const entity = mockEntity();
    const existingWithSku = mockEntity();
    existingWithSku.id = 'uuid-2';

    repository.findById.mockResolvedValue(entity);
    repository.findBySkuIgnoringId.mockResolvedValue(existingWithSku);

    await expect(
      service.execute('uuid-1', { sku: 'SKU-DUPLICADO' }),
    ).rejects.toThrow(ConflictException);
  });

  it('não deve verificar SKU quando sku não for informado', async () => {
    const entity = mockEntity();
    repository.findById.mockResolvedValue(entity);
    repository.save.mockResolvedValue(entity);

    await service.execute('uuid-1', { name: 'Novo Nome' });

    expect(repository.findBySkuIgnoringId).not.toHaveBeenCalled();
  });

  it('deve atualizar apenas os campos informados', async () => {
    const entity = mockEntity();
    repository.findById.mockResolvedValue(entity);
    repository.save.mockResolvedValue(entity);

    await service.execute('uuid-1', { price: 99.9 });

    expect(repository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Camiseta Básica',
        price: 99.9,
      }),
    );
  });
});
