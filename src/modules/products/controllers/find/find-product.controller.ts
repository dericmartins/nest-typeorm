import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { FindProductRequestDto } from '../../dtos/request/find-product-request.dto';
import {
  ProductResponseDto,
  ProductPaginatedResponseDto,
} from '../../dtos/response/product-response.dto';
import { FindProductService } from '../../services/find-product.service';
import {
  FindProductsSwagger,
  FindProductByIdSwagger,
} from './find-product.swagger';

@ApiTags('products')
@Controller('products')
export class FindProductController {
  constructor(private readonly findProductService: FindProductService) {}

  @Get()
  @FindProductsSwagger()
  async findAll(
    @Query() filters: FindProductRequestDto,
  ): Promise<ProductPaginatedResponseDto> {
    return this.findProductService.execute(filters);
  }

  @Get(':id')
  @FindProductByIdSwagger()
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProductResponseDto> {
    return this.findProductService.findOne(id);
  }
}
