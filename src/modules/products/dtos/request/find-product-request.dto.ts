import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class FindProductRequestDto {
  @ApiPropertyOptional({
    description: 'Busca por nome ou descrição',
    example: 'camiseta',
  })
  @IsOptional()
  @IsString({ message: 'O campo search deve ser uma string.' })
  search?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por SKU',
    example: 'CAM-BAS-001',
  })
  @IsOptional()
  @IsString({ message: 'O campo sku deve ser uma string.' })
  sku?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por status ativo/inativo',
    example: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'O campo isActive deve ser um booleano.' })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Preço mínimo',
    example: 10,
  })
  @IsOptional()
  @IsNumber({}, { message: 'O campo minPrice deve ser um número.' })
  @Min(0, { message: 'O preço mínimo deve ser no mínimo 0.' })
  @Type(() => Number)
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'Preço máximo',
    example: 100,
  })
  @IsOptional()
  @IsNumber({}, { message: 'O campo maxPrice deve ser um número.' })
  @Min(0, { message: 'O preço máximo deve ser no mínimo 0.' })
  @Type(() => Number)
  maxPrice?: number;

  @ApiPropertyOptional({
    description: 'Página atual',
    example: 1,
    default: 1,
  })
  @IsOptional()
  @IsInt({ message: 'O campo page deve ser um inteiro.' })
  @Min(1, { message: 'A página deve ser no mínimo 1.' })
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Itens por página',
    example: 10,
    default: 10,
  })
  @IsOptional()
  @IsInt({ message: 'O campo limit deve ser um inteiro.' })
  @Min(1, { message: 'O limite deve ser no mínimo 1.' })
  @Max(100, { message: 'O limite deve ser no máximo 100.' })
  @Type(() => Number)
  limit?: number = 10;
}
