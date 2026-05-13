import { ProductMapper } from './product.mapper';
import { ProductEntity } from '../entities/product.entity';

const mockEntity = (): ProductEntity => {
  const entity = new ProductEntity();
  entity.id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
  entity.name = 'Camiseta Básica';
  entity.sku = 'CAM-BAS-001';
  entity.description = 'Descrição do produto';
  entity.price = 49.9;
  entity.quantity = 100;
  entity.isActive = true;
  entity.createdAt = new Date('2026-01-01T00:00:00.000Z');
  entity.updatedAt = new Date('2026-01-01T00:00:00.000Z');
  entity.deletedAt = null;
  return entity;
};

describe('ProductMapper', () => {
  describe('toResponse', () => {
    it('deve converter entity para response DTO', () => {
      const entity = mockEntity();
      const response = ProductMapper.toResponse(entity);

      expect(response.id).toBe(entity.id);
      expect(response.name).toBe(entity.name);
      expect(response.sku).toBe(entity.sku);
      expect(response.description).toBe(entity.description);
      expect(response.price).toBe(49.9);
      expect(response.quantity).toBe(100);
      expect(response.isActive).toBe(true);
      expect(response.createdAt).toEqual(entity.createdAt);
      expect(response.updatedAt).toEqual(entity.updatedAt);
    });

    it('deve converter price string para number (comportamento do TypeORM com numeric)', () => {
      const entity = mockEntity();
      (entity as any).price = '49.90';

      const response = ProductMapper.toResponse(entity);

      expect(response.price).toBe(49.9);
      expect(typeof response.price).toBe('number');
    });

    it('deve manter description null quando for null', () => {
      const entity = mockEntity();
      entity.description = null;

      const response = ProductMapper.toResponse(entity);

      expect(response.description).toBeNull();
    });
  });

  describe('toResponseList', () => {
    it('deve converter lista de entities para lista de response DTOs', () => {
      const entities = [mockEntity(), mockEntity()];
      entities[1].id = 'outro-id';

      const responses = ProductMapper.toResponseList(entities);

      expect(responses).toHaveLength(2);
      expect(responses[0].id).toBe(entities[0].id);
      expect(responses[1].id).toBe(entities[1].id);
    });

    it('deve retornar lista vazia quando não houver entities', () => {
      const responses = ProductMapper.toResponseList([]);

      expect(responses).toHaveLength(0);
    });
  });

  describe('toPaginatedResponse', () => {
    it('deve criar response paginada corretamente', () => {
      const entities = [mockEntity()];

      const response = ProductMapper.toPaginatedResponse({
        entities,
        total: 50,
        page: 2,
        limit: 10,
      });

      expect(response.data).toHaveLength(1);
      expect(response.total).toBe(50);
      expect(response.page).toBe(2);
      expect(response.limit).toBe(10);
      expect(response.totalPages).toBe(5);
    });

    it('deve calcular totalPages corretamente com resto', () => {
      const response = ProductMapper.toPaginatedResponse({
        entities: [],
        total: 23,
        page: 1,
        limit: 10,
      });

      expect(response.totalPages).toBe(3);
    });

    it('deve retornar totalPages 0 quando total for 0', () => {
      const response = ProductMapper.toPaginatedResponse({
        entities: [],
        total: 0,
        page: 1,
        limit: 10,
      });

      expect(response.totalPages).toBe(0);
    });
  });
});
