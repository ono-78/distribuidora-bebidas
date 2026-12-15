import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class AssistantChatDto {
  @ApiProperty({
    example: 'Quiero bebidas energizantes o refrescantes por menos de 150 Bs para un evento',
  })
  @IsString()
  @IsNotEmpty({ message: 'El mensaje no puede estar vacío.' })
  @MaxLength(600)
  message: string;

  @ApiPropertyOptional({
    description: 'Historial reciente opcional de conversación',
  })
  @IsOptional()
  @IsArray()
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}
