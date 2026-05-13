import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsNumber,
  IsInt,
  Min,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SaveProductRequestDto {
  @ApiProperty({
    description: 'Nome do produto',
    example: 'Camiseta Básica',
    maxLength: 120,
  })
  @IsString({ message: 'O nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  @MaxLength(120, { message: 'O nome deve ter no máximo 120 caracteres.' })
  name: string;

  @ApiProperty({
    description: 'SKU único do produto',
    example: 'CAM-BAS-001',
    maxLength: 80,
  })
  @IsString({ message: 'O SKU deve ser uma string.' })
  @IsNotEmpty({ message: 'O SKU é obrigatório.' })
  @MaxLength(80, { message: 'O SKU deve ter no máximo 80 caracteres.' })
  sku: string;

  @ApiPropertyOptional({
    description: 'Descrição do produto',
    example: 'Camiseta de algodão 100% confortável',
  })
  @IsOptional()
  @IsString({ message: 'A descrição deve ser uma string.' })
  description?: string;

  @ApiProperty({
    description: 'Preço do produto',
    example: 49.9,
  })
  @IsNumber({}, { message: 'O preço deve ser um número.' })
  @Min(0, { message: 'O preço deve ser um valor positivo.' })
  @Type(() => Number)
  price: number;

  @ApiProperty({
    description: 'Quantidade em estoque',
    example: 100,
  })
  @IsInt({ message: 'A quantidade deve ser um número inteiro.' })
  @Min(0, { message: 'A quantidade deve ser no mínimo 0.' })
  @Type(() => Number)
  quantity: number;

  @ApiPropertyOptional({
    description: 'Se o produto está ativo',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'O campo isActive deve ser um booleano.' })
  isActive?: boolean;
}
