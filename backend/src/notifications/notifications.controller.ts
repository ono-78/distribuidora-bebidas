import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { SendTelegramDto } from './dto/telegram.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('Integraciones (GitHub / Despliegue -> Telegram)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operador')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('telegram/config')
  @ApiOperation({ summary: 'Consultar estado de configuración de Telegram' })
  getConfig() {
    return this.notificationsService.getTelegramConfig();
  }

  @Post('telegram')
  @ApiOperation({
    summary:
      'Enviar URL de GitHub y URL de despliegue al Inbox de Telegram',
  })
  sendTelegram(@Body() dto: SendTelegramDto) {
    return this.notificationsService.sendTelegramReport(dto);
  }
}
