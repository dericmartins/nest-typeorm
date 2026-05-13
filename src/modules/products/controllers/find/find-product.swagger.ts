import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiParam,
} from '@nestjs/swagger';

import {
  ProductResponseDto,
  ProductPaginatedResponseDto,
} from '../../dtos/response/product-response.dto';

export function FindProductsSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Listar produtos',
      description:
        'Retorna uma lista paginada de produtos com filtros opcionais.',
    }),
    ApiOkResponse({
      description: 'Lista de produtos retornada com sucesso.',
      type: ProductPaginatedResponseDto,
    }),
    ApiBadRequestResponse({
      description: 'Parâmetros de consulta inválidos.',
    }),
  );
}

export function FindProductByIdSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Buscar produto por ID',
      description: 'Retorna os dados de um produto específico pelo seu ID.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID do produto (UUID)',
      example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    }),
    ApiOkResponse({
      description: 'Produto encontrado com sucesso.',
      type: ProductResponseDto,
    }),
    ApiNotFoundResponse({
      description: 'Produto não encontrado.',
    }),
  );
}
