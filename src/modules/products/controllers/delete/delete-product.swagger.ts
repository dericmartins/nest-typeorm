import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiNoContentResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

export function DeleteProductSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Remover produto',
      description:
        'Realiza soft delete de um produto pelo seu ID. O produto não é excluído fisicamente.',
    }),
    ApiParam({
      name: 'id',
      description: 'ID do produto (UUID)',
      example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    }),
    ApiNoContentResponse({
      description: 'Produto removido com sucesso.',
    }),
    ApiNotFoundResponse({
      description: 'Produto não encontrado.',
    }),
  );
}
