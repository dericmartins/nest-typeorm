import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SaveProductRequestDto } from '../../dtos/request/save-product-request.dto';
import { ProductResponseDto } from '../../dtos/response/product-response.dto';
import { SaveProductService } from '../../services/save-product.service';
import { SaveProductSwagger } from './save-product.swagger';

@ApiTags('products')
@Controller('products')
export class SaveProductController {
  constructor(private readonly saveProductService: SaveProductService) {}

  @Post()
  @SaveProductSwagger()
  async handle(
    @Body() dto: SaveProductRequestDto,
  ): Promise<ProductResponseDto> {
    return this.saveProductService.execute(dto);
  }
}
