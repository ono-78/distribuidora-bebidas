import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @ApiPropertyOptional({ example: 'monster-energy' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  slug?: string;

  @ApiProperty({ example: 'Monster Energy 473ml' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del producto es requerido.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({
    example: 'Bebida energizante premium con cafeína y vitaminas B.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiProperty({ example: 250 })
  @Type(() => Number)
  @IsNumber({}, { message: 'El precio debe ser numérico.' })
  @IsPositive({ message: 'El precio en Bs. debe ser mayor a 0.' })
  price: number;

  @ApiProperty({ example: 60 })
  @Type(() => Number)
  @IsInt({ message: 'El stock debe ser un número entero.' })
  @Min(0, { message: 'El stock no puede ser negativo.' })
  stock: number;

  @ApiProperty({
    example:
      'https://api.builder.io/api/v1/image/assets/TEMP/b5e70d0f18ce4d90488833332be609322b63fb28?width=664',
  })
  @IsString()
  @IsNotEmpty({ message: 'La URL de la imagen es requerida.' })
  @MaxLength(500)
  image: string;

  @ApiProperty({ enum: ['energizantes', 'refrescantes', 'alcoholicas'] })
  @IsIn(['energizantes', 'refrescantes', 'alcoholicas'], {
    message:
      'La categoría debe ser energizantes, refrescantes o alcoholicas.',
  })
  category: 'energizantes' | 'refrescantes' | 'alcoholicas';
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}
