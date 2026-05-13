import { Body, Controller, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { UpdateProductRequestDto } from '../../dtos/request/update-product-request.dto';
import { ProductResponseDto } from '../../dtos/response/product-response.dto';
import { UpdateProductService } from '../../services/update-product.service';
import { UpdateProductSwagger } from './update-product.swagger';

@ApiTags('products')
@Controller('products')
export class UpdateProductController {
  constructor(private readonly updateProductService: UpdateProductService) {}

  @Patch(':id')
  @UpdateProductSwagger()
  async handle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductRequestDto,
  ): Promise<ProductResponseDto> {
    return this.updateProductService.execute(id, dto);
  }
}
