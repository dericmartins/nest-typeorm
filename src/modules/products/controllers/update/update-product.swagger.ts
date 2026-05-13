import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiParam,
} from '@nestjs/swagger';

import { ProductResponseDto } from '../../dtos/response/product-response.dto';

export function UpdateProductSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Atualizar produto',
      description:
        'Atualiza parcialmente os dados de um produto existente pelo seu ID.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID do produto (UUID)',
      example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    }),
    ApiOkResponse({
      description: 'Produto atualizado com sucesso.',
      type: ProductResponseDto,
    }),
    ApiBadRequestResponse({
      description: 'Dados de entrada inválidos.',
    }),
    ApiNotFoundResponse({
      description: 'Produto não encontrado.',
    }),
    ApiConflictResponse({
      description: 'Já existe um produto com este SKU.',
    }),
  );
}
