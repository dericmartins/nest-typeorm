import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiProduces,
} from '@nestjs/swagger';

export function ExportProductSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Exportar produtos em CSV',
      description:
        'Exporta os produtos filtrados em formato CSV. Aceita os mesmos filtros da listagem.',
    }),
    ApiProduces('text/csv'),
    ApiOkResponse({
      description: 'Arquivo CSV com os produtos exportados.',
      schema: {
        type: 'string',
        example:
          'id,name,sku,price,quantity,isActive,createdAt\na1b2c3d4-e5f6-7890-abcd-ef1234567890,"Camiseta Básica","CAM-BAS-001",49.90,100,true,2026-01-01T00:00:00.000Z',
      },
    }),
    ApiBadRequestResponse({
      description: 'Parâmetros de consulta inválidos.',
    }),
  );
}
