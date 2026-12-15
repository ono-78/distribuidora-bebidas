import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AccessLogsService } from './access-logs.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';

@ApiTags('Logs de Acceso')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('access-logs')
export class AccessLogsController {
  constructor(private readonly accessLogsService: AccessLogsService) {}

  @Get()
  @ApiOperation({
    summary: 'Consultar historial de ingresos y salidas del sistema',
  })
  @ApiQuery({ name: 'usuario', required: false })
  @ApiQuery({ name: 'evento', required: false, enum: ['ingreso', 'salida'] })
  @ApiQuery({ name: 'from', required: false, example: '2026-01-01' })
  @ApiQuery({ name: 'to', required: false, example: '2026-12-31' })
  @ApiQuery({ name: 'limit', required: false, example: 100 })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('usuario') usuario?: string,
    @Query('evento') evento?: 'ingreso' | 'salida',
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: string,
  ) {
    const onlyUserId = user.role === 'cliente' ? user.id : undefined;
    return this.accessLogsService.findAll({
      usuario,
      evento,
      from,
      to,
      limit: limit ? Number(limit) : 100,
      onlyUserId,
    });
  }
}
