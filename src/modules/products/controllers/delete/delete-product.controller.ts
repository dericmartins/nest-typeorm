import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { DeleteProductService } from '../../services/delete-product.service';
import { DeleteProductSwagger } from './delete-product.swagger';

@ApiTags('products')
@Controller('products')
export class DeleteProductController {
  constructor(private readonly deleteProductService: DeleteProductService) {}

  @Delete(':id')
  @DeleteProductSwagger()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.deleteProductService.execute(id);
  }
}
