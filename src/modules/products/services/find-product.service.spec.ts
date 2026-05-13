import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';

import { FindProductService } from './find-product.service';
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

describe('FindProductService', () => {
  let service: FindProductService;
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindProductService,
        {
          provide: ProductRepository,
          useValue: {
            findMany: jest.fn(),
            findById: jest.fn(),
          },
        },
        ProductBusinessValidation,
      ],
    }).compile();

    service = module.get<FindProductService>(FindProductService);
    repository = module.get(ProductRepository);
  });

  describe('execute', () => {
    it('deve retornar lista paginada de produtos', async () => {
      const entities = [mockEntity()];
      repository.findMany.mockResolvedValue([entities, 1]);

      const result = await service.execute({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('deve retornar lista vazia quando não houver produtos', async () => {
      repository.findMany.mockResolvedValue([[], 0]);

      const result = await service.execute({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
    });

    it('deve lançar BadRequestException quando minPrice > maxPrice', async () => {
      await expect(
        service.execute({ minPrice: 100, maxPrice: 10 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('deve usar valores padrão para page e limit', async () => {
      repository.findMany.mockResolvedValue([[], 0]);

      await service.execute({});

      expect(repository.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, limit: 10 }),
      );
    });
  });

  describe('findOne', () => {
    it('deve retornar produto quando encontrado', async () => {
      const entity = mockEntity();
      repository.findById.mockResolvedValue(entity);

      const result = await service.findOne('uuid-1');

      expect(result.id).toBe('uuid-1');
      expect(result.name).toBe('Camiseta Básica');
    });

    it('deve lançar NotFoundException quando produto não existir', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findOne('uuid-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
