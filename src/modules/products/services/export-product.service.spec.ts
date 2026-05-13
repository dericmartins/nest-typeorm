import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';

import { ExportProductService } from './export-product.service';
import { ProductRepository } from '../repositories/product.repository';
import { ProductBusinessValidation } from '../validations/product-business.validation';
import { ProductEntity } from '../entities/product.entity';

const mockEntity = (overrides?: Partial<ProductEntity>): ProductEntity => {
  const entity = new ProductEntity();
  entity.id = 'uuid-1';
  entity.name = 'Camiseta Básica';
  entity.sku = 'CAM-BAS-001';
  entity.description = 'Descrição';
  entity.price = 49.9;
  entity.quantity = 100;
  entity.isActive = true;
  entity.createdAt = new Date('2026-01-01T00:00:00.000Z');
  entity.updatedAt = new Date('2026-01-01T00:00:00.000Z');
  entity.deletedAt = null;
  Object.assign(entity, overrides);
  return entity;
};

describe('ExportProductService', () => {
  let service: ExportProductService;
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExportProductService,
        {
          provide: ProductRepository,
          useValue: {
            findMany: jest.fn(),
          },
        },
        ProductBusinessValidation,
      ],
    }).compile();

    service = module.get<ExportProductService>(ExportProductService);
    repository = module.get(ProductRepository);
  });

  it('deve gerar CSV com cabeçalho e dados', async () => {
    const entities = [mockEntity()];
    repository.findMany.mockResolvedValue([entities, 1]);

    const csv = await service.execute({});

    const lines = csv.split('\n');
    expect(lines[0]).toBe('id,name,sku,price,quantity,isActive,createdAt');
    expect(lines[1]).toContain('uuid-1');
    expect(lines[1]).toContain('"Camiseta Básica"');
    expect(lines[1]).toContain('"CAM-BAS-001"');
    expect(lines[1]).toContain('49.9');
    expect(lines[1]).toContain('100');
    expect(lines[1]).toContain('true');
  });

  it('deve retornar apenas cabeçalho quando não houver produtos', async () => {
    repository.findMany.mockResolvedValue([[], 0]);

    const csv = await service.execute({});

    const lines = csv.split('\n');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toBe('id,name,sku,price,quantity,isActive,createdAt');
  });

  it('deve converter price string para number no CSV', async () => {
    const entity = mockEntity();
    (entity as any).price = '99.90';
    repository.findMany.mockResolvedValue([[entity], 1]);

    const csv = await service.execute({});

    expect(csv).toContain('99.9');
  });

  it('deve escapar aspas duplas em nomes', async () => {
    const entity = mockEntity({ name: 'Camiseta "Premium"' });
    repository.findMany.mockResolvedValue([[entity], 1]);

    const csv = await service.execute({});

    expect(csv).toContain('"Camiseta ""Premium"""');
  });

  it('deve usar limit alto para exportação', async () => {
    repository.findMany.mockResolvedValue([[], 0]);

    await service.execute({});

    expect(repository.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 10000 }),
    );
  });

  it('deve lançar BadRequestException quando minPrice > maxPrice', async () => {
    await expect(
      service.execute({ minPrice: 200, maxPrice: 50 }),
    ).rejects.toThrow(BadRequestException);
  });
});
