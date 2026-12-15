import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';

export class OrderItemInputDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'El ID del producto debe ser numérico.' })
  @IsPositive()
  productId: number;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  @IsPositive({ message: 'La cantidad debe ser mayor a 0.' })
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ enum: ['qr', 'bank'] })
  @IsIn(['qr', 'bank'], {
    message: 'El método de pago debe ser qr o bank.',
  })
  paymentMethod: 'qr' | 'bank';

  @ApiProperty({ type: [OrderItemInputDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'El carrito debe contener al menos 1 producto.' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items: OrderItemInputDto[];

  @ApiPropertyOptional({ example: 'Cliente Demo' })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiPropertyOptional({ example: 'cliente@bebidas.bo' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({ example: '+591 70000003' })
  @IsOptional()
  @IsString()
  customerPhone?: string;
}
