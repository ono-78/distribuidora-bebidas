import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, IsString, IsUrl, MaxLength } from 'class-validator';

export class SendTelegramDto {
  @ApiPropertyOptional({
    example: 'https://github.com/tu-usuario/distribuidora-bebidas',
  })
  @IsOptional()
  @IsUrl({}, { message: 'La URL de GitHub debe ser una URL válida.' })
  githubUrl?: string;

  @ApiPropertyOptional({
    example: 'https://distribuidora-bebidas.vercel.app',
  })
  @IsOptional()
  @IsUrl({}, { message: 'La URL de despliegue debe ser una URL válida.' })
  deployUrl?: string;

  @ApiPropertyOptional({ example: 'Entrega final proyecto Distribuidora' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  customNote?: string;

  @ApiPropertyOptional({ description: 'Bot Token opcional si no está en .env' })
  @IsOptional()
  @IsString()
  botToken?: string;

  @ApiPropertyOptional({ description: 'Chat ID opcional si no está en .env' })
  @IsOptional()
  @IsString()
  chatId?: string;

  @ApiPropertyOptional({
    description:
      'ID de un mensaje anterior en Telegram para editarlo (ej. añadir URL de despliegue al mensaje previo de GitHub)',
    example: 42,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'editMessageId debe ser un entero positivo.' })
  @IsPositive()
  editMessageId?: number;
}
