import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductEntity } from './entities/product.entity';
import { ProductRepository } from './repositories/product.repository';
import { ProductBusinessValidation } from './validations/product-business.validation';
import { SaveProductService } from './services/save-product.service';
import { FindProductService } from './services/find-product.service';
import { UpdateProductService } from './services/update-product.service';
import { DeleteProductService } from './services/delete-product.service';
import { ExportProductService } from './services/export-product.service';
import { ExportProductController } from './controllers/export/export-product.controller';
import { SaveProductController } from './controllers/save/save-product.controller';
import { FindProductController } from './controllers/find/find-product.controller';
import { UpdateProductController } from './controllers/update/update-product.controller';
import { DeleteProductController } from './controllers/delete/delete-product.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity])],
  controllers: [
    ExportProductController,
    SaveProductController,
    FindProductController,
    UpdateProductController,
    DeleteProductController,
  ],
  providers: [
    ProductRepository,
    ProductBusinessValidation,
    SaveProductService,
    FindProductService,
    UpdateProductService,
    DeleteProductService,
    ExportProductService,
  ],
})
export class ProductModule {}
