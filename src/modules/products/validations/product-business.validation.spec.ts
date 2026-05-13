import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { ProductBusinessValidation } from './product-business.validation';
import { ProductEntity } from '../entities/product.entity';

describe('ProductBusinessValidation', () => {
  let validation: ProductBusinessValidation;

  beforeEach(() => {
    validation = new ProductBusinessValidation();
  });

  describe('validateExists', () => {
    it('deve lançar NotFoundException quando entity for null', () => {
      expect(() => validation.validateExists(null)).toThrow(
        NotFoundException,
      );
      expect(() => validation.validateExists(null)).toThrow(
        'Produto não encontrado.',
      );
    });

    it('não deve lançar exceção quando entity existir', () => {
      const entity = new ProductEntity();
      entity.id = 'uuid-1';

      expect(() => validation.validateExists(entity)).not.toThrow();
    });
  });

  describe('validateSkuAvailable', () => {
    it('deve lançar ConflictException quando SKU já existir', () => {
      const entity = new ProductEntity();
      entity.sku = 'SKU-001';

      expect(() => validation.validateSkuAvailable(entity)).toThrow(
        ConflictException,
      );
      expect(() => validation.validateSkuAvailable(entity)).toThrow(
        'Já existe um produto com este SKU.',
      );
    });

    it('não deve lançar exceção quando SKU estiver disponível', () => {
      expect(() => validation.validateSkuAvailable(null)).not.toThrow();
    });
  });

  describe('validatePriceRange', () => {
    it('deve lançar BadRequestException quando minPrice > maxPrice', () => {
      expect(() => validation.validatePriceRange(100, 50)).toThrow(
        BadRequestException,
      );
    });

    it('não deve lançar exceção quando minPrice < maxPrice', () => {
      expect(() => validation.validatePriceRange(10, 100)).not.toThrow();
    });

    it('não deve lançar exceção quando minPrice === maxPrice', () => {
      expect(() => validation.validatePriceRange(50, 50)).not.toThrow();
    });

    it('não deve lançar exceção quando valores forem undefined', () => {
      expect(() => validation.validatePriceRange(undefined, undefined)).not.toThrow();
      expect(() => validation.validatePriceRange(10, undefined)).not.toThrow();
      expect(() => validation.validatePriceRange(undefined, 100)).not.toThrow();
    });
  });
});
