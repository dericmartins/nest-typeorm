import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';

import { SaveProductService } from './save-product.service';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';
import { ProductEntity } from '../entities/product.entity';
import { SaveProductRequestDto } from '../dtos/request/save-product-request.dto';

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

describe('SaveProductService', () => {
  let service: SaveProductService;
  let repository: jest.Mocked<ProductRepository>;
  let validation: ProductBusinessValidation;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SaveProductService,
        {
          provide: ProductRepository,
          useValue: {
            findBySku: jest.fn(),
            create: jest.fn(),
          },
        },
        ProductBusinessValidation,
      ],
    }).compile();

    service = module.get<SaveProductService>(SaveProductService);
    repository = module.get(ProductRepository);
    validation = module.get<ProductBusinessValidation>(ProductBusinessValidation);
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  it('deve criar um produto com sucesso', async () => {
    const dto: SaveProductRequestDto = {
      name: 'Camiseta Básica',
      sku: 'CAM-BAS-001',
      description: 'Descrição',
      price: 49.9,
      quantity: 100,
    };

    repository.findBySku.mockResolvedValue(null);
    repository.create.mockResolvedValue(mockEntity());

    const result = await service.execute(dto);

    expect(repository.findBySku).toHaveBeenCalledWith('CAM-BAS-001');
    expect(repository.create).toHaveBeenCalled();
    expect(result.id).toBe('uuid-1');
    expect(result.name).toBe('Camiseta Básica');
    expect(result.sku).toBe('CAM-BAS-001');
  });

  it('deve lançar ConflictException quando SKU já existir', async () => {
    const dto: SaveProductRequestDto = {
      name: 'Camiseta Básica',
      sku: 'CAM-BAS-001',
      price: 49.9,
      quantity: 100,
    };

    repository.findBySku.mockResolvedValue(mockEntity());

    await expect(service.execute(dto)).rejects.toThrow(ConflictException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('deve definir isActive como true quando não informado', async () => {
    const dto: SaveProductRequestDto = {
      name: 'Produto',
      sku: 'PRD-001',
      price: 10,
      quantity: 5,
    };

    repository.findBySku.mockResolvedValue(null);
    repository.create.mockResolvedValue(mockEntity());

    await service.execute(dto);

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ isActive: true }),
    );
  });
});
