import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { ProductResponseDto } from '../../dtos/response/product-response.dto';

export function SaveProductSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Criar um novo produto',
      description: 'Cria um novo produto no sistema com os dados informados.',
    }),
    ApiCreatedResponse({
      description: 'Produto criado com sucesso.',
      type: ProductResponseDto,
    }),
    ApiBadRequestResponse({
      description: 'Dados de entrada inválidos.',
    }),
    ApiConflictResponse({
      description: 'Já existe um produto com este SKU.',
    }),
  );
}
