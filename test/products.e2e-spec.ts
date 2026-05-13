import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';

import { ProductModule } from '../src/modules/products/product.module';
import { ProductEntity } from '../src/modules/products/entities/product.entity';

/**
 * Repositório in-memory para testes E2E.
 * Simula o comportamento do TypeORM Repository sem depender de banco real.
 */
class InMemoryProductRepository {
  private products: ProductEntity[] = [];
  private idCounter = 0;

  private metadata = {
    columns: [],
    relations: [],
    connection: { options: { type: 'postgres' } },
    targetName: 'ProductEntity',
  };

  createQueryBuilder(alias: string) {
    const self = this;
    let filters: {
      search?: string;
      sku?: string;
      isActive?: boolean;
      minPrice?: number;
      maxPrice?: number;
    } = {};
    let skipValue = 0;
    let takeValue = 10;

    const qb = {
      orderBy: () => qb,
      andWhere: (condition: string, params: Record<string, any>) => {
        if (condition.includes('ILIKE') || condition.includes('LIKE')) {
          filters.search = params.search?.replace(/%/g, '');
        }
        if (condition.includes('sku =')) {
          filters.sku = params.sku;
        }
        if (condition.includes('is_active')) {
          filters.isActive = params.isActive;
        }
        if (condition.includes('price >=')) {
          filters.minPrice = params.minPrice;
        }
        if (condition.includes('price <=')) {
          filters.maxPrice = params.maxPrice;
        }
        return qb;
      },
      skip: (value: number) => {
        skipValue = value;
        return qb;
      },
      take: (value: number) => {
        takeValue = value;
        return qb;
      },
      where: (condition: string, params: Record<string, any>) => {
        if (params.sku) filters.sku = params.sku;
        return qb;
      },
      getOne: () => {
        const active = self.products.filter((p) => !p.deletedAt);
        return Promise.resolve(
          active.find((p) => p.sku === filters.sku) || null,
        );
      },
      getManyAndCount: () => {
        let result = self.products.filter((p) => !p.deletedAt);

        if (filters.search) {
          const s = filters.search.toLowerCase();
          result = result.filter(
            (p) =>
              p.name.toLowerCase().includes(s) ||
              (p.description && p.description.toLowerCase().includes(s)),
          );
        }
        if (filters.sku) {
          result = result.filter((p) => p.sku === filters.sku);
        }
        if (filters.isActive !== undefined) {
          result = result.filter((p) => p.isActive === filters.isActive);
        }
        if (filters.minPrice !== undefined) {
          result = result.filter((p) => Number(p.price) >= filters.minPrice!);
        }
        if (filters.maxPrice !== undefined) {
          result = result.filter((p) => Number(p.price) <= filters.maxPrice!);
        }

        const total = result.length;
        const paginated = result.slice(skipValue, skipValue + takeValue);
        return Promise.resolve([paginated, total] as [ProductEntity[], number]);
      },
    };

    return qb;
  }

  create(data: Partial<ProductEntity>): ProductEntity {
    const entity = new ProductEntity();
    Object.assign(entity, data);
    return entity;
  }

  async save(entity: ProductEntity): Promise<ProductEntity> {
    if (!entity.id) {
      entity.id = `00000000-0000-0000-0000-${String(++this.idCounter).padStart(12, '0')}`;
      entity.createdAt = new Date();
      entity.updatedAt = new Date();
      entity.deletedAt = null;
      if (entity.isActive === undefined) entity.isActive = true;
      if (entity.quantity === undefined) entity.quantity = 0;
      this.products.push(entity);
    } else {
      entity.updatedAt = new Date();
      const index = this.products.findIndex((p) => p.id === entity.id);
      if (index >= 0) {
        this.products[index] = entity;
      }
    }
    return entity;
  }

  async findOne(options: { where: { id?: string; sku?: string } }): Promise<ProductEntity | null> {
    const active = this.products.filter((p) => !p.deletedAt);
    if (options.where.id) {
      return active.find((p) => p.id === options.where.id) || null;
    }
    if (options.where.sku) {
      return active.find((p) => p.sku === options.where.sku) || null;
    }
    return null;
  }

  async softDelete(id: string): Promise<any> {
    const product = this.products.find((p) => p.id === id);
    if (product) {
      product.deletedAt = new Date();
    }
    return { affected: product ? 1 : 0 };
  }
}

describe('Products (e2e)', () => {
  let app: INestApplication;
  let createdProductId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ProductModule],
    })
      .overrideProvider(getRepositoryToken(ProductEntity))
      .useValue(new InMemoryProductRepository())
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  // =========================================
  // POST /api/v1/products
  // =========================================
  describe('POST /api/v1/products', () => {
    it('deve criar um produto com sucesso', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .send({
          name: 'Camiseta Básica',
          sku: 'CAM-BAS-001',
          description: 'Camiseta de algodão',
          price: 49.9,
          quantity: 100,
          isActive: true,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.id).toBeDefined();
          expect(res.body.name).toBe('Camiseta Básica');
          expect(res.body.sku).toBe('CAM-BAS-001');
          expect(res.body.quantity).toBe(100);
          expect(res.body.isActive).toBe(true);
          createdProductId = res.body.id;
        });
    });

    it('deve rejeitar quando campos obrigatórios faltam', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .send({})
        .expect(400);
    });

    it('deve rejeitar SKU duplicado', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .send({
          name: 'Outro Produto',
          sku: 'CAM-BAS-001',
          price: 29.9,
          quantity: 50,
        })
        .expect(409);
    });

    it('deve rejeitar campos não permitidos (forbidNonWhitelisted)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .send({
          name: 'Produto',
          sku: 'SKU-EXTRA',
          price: 10,
          quantity: 1,
          campoInvalido: 'valor',
        })
        .expect(400);
    });

    it('deve rejeitar preço negativo', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .send({
          name: 'Produto',
          sku: 'SKU-NEG',
          price: -10,
          quantity: 1,
        })
        .expect(400);
    });

    it('deve rejeitar quantidade negativa', () => {
      return request(app.getHttpServer())
        .post('/api/v1/products')
        .send({
          name: 'Produto',
          sku: 'SKU-QNEG',
          price: 10,
          quantity: -5,
        })
        .expect(400);
    });
  });

  // =========================================
  // GET /api/v1/products
  // =========================================
  describe('GET /api/v1/products', () => {
    it('deve retornar lista paginada de produtos', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products')
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(res.body.total).toBeDefined();
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(10);
          expect(res.body.totalPages).toBeDefined();
        });
    });

    it('deve filtrar por search', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products?search=Camiseta')
        .expect(200)
        .expect((res) => {
          expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        });
    });

    it('deve respeitar paginação', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products?page=1&limit=5')
        .expect(200)
        .expect((res) => {
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(5);
        });
    });

    it('deve rejeitar limit acima de 100', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products?limit=200')
        .expect(400);
    });
  });

  // =========================================
  // GET /api/v1/products/:id
  // =========================================
  describe('GET /api/v1/products/:id', () => {
    it('deve retornar produto por ID', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/products/${createdProductId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdProductId);
          expect(res.body.name).toBe('Camiseta Básica');
        });
    });

    it('deve retornar 404 para ID inexistente', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products/00000000-0000-0000-0000-999999999999')
        .expect(404);
    });

    it('deve retornar 400 para ID inválido', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products/id-invalido')
        .expect(400);
    });
  });

  // =========================================
  // PATCH /api/v1/products/:id
  // =========================================
  describe('PATCH /api/v1/products/:id', () => {
    it('deve atualizar produto parcialmente', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/products/${createdProductId}`)
        .send({ name: 'Camiseta Premium' })
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('Camiseta Premium');
          expect(res.body.sku).toBe('CAM-BAS-001');
        });
    });

    it('deve retornar 404 para ID inexistente', () => {
      return request(app.getHttpServer())
        .patch('/api/v1/products/00000000-0000-0000-0000-999999999999')
        .send({ name: 'Nome' })
        .expect(404);
    });

    it('deve rejeitar campos não permitidos', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/products/${createdProductId}`)
        .send({ campoInvalido: 'valor' })
        .expect(400);
    });
  });

  // =========================================
  // GET /api/v1/products/export
  // =========================================
  describe('GET /api/v1/products/export', () => {
    it('deve retornar CSV com content-type correto', () => {
      return request(app.getHttpServer())
        .get('/api/v1/products/export')
        .expect(200)
        .expect('Content-Type', /text\/csv/)
        .expect((res) => {
          const lines = res.text.split('\n');
          expect(lines[0]).toBe(
            'id,name,sku,price,quantity,isActive,createdAt',
          );
          expect(lines.length).toBeGreaterThanOrEqual(2);
        });
    });
  });

  // =========================================
  // DELETE /api/v1/products/:id
  // =========================================
  describe('DELETE /api/v1/products/:id', () => {
    it('deve realizar soft delete com sucesso', () => {
      return request(app.getHttpServer())
        .delete(`/api/v1/products/${createdProductId}`)
        .expect(204);
    });

    it('deve retornar 404 após soft delete', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/products/${createdProductId}`)
        .expect(404);
    });

    it('deve retornar 404 para ID inexistente', () => {
      return request(app.getHttpServer())
        .delete('/api/v1/products/00000000-0000-0000-0000-999999999999')
        .expect(404);
    });
  });
});
