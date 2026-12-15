import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AssistantService } from './assistant.service';
import { AssistantChatDto } from './dto/chat.dto';

@ApiTags('Agente Inteligente (Opcional #20)')
@Controller('assistant')
export class AssistantController {
  constructor(private readonly assistantService: AssistantService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Consultar al asistente inteligente de bebidas con datos reales del catálogo MySQL',
  })
  chat(@Body() dto: AssistantChatDto) {
    return this.assistantService.chat(dto.message);
  }
}
