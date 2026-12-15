import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ReportsService } from './reports.service';

@ApiTags('Reportes y Estadísticas (PDF y Gráficos)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operador')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('stats')
  @ApiOperation({
    summary: 'Estadísticas agregadas para gráficos del dashboard',
  })
  getStats() {
    return this.reportsService.getStats();
  }

  @Get('catalog/pdf')
  @ApiOperation({ summary: 'Descargar reporte PDF de catálogo e inventario' })
  async getCatalogPdf(@Res() res: Response) {
    const buffer = await this.reportsService.generateCatalogPdf();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="catalogo-bebidas.pdf"',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Get('orders/pdf')
  @ApiOperation({ summary: 'Descargar reporte PDF de pedidos y ventas' })
  async getOrdersPdf(@Res() res: Response) {
    const buffer = await this.reportsService.generateOrdersPdf();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="reporte-ventas.pdf"',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Get('access-logs/pdf')
  @ApiOperation({
    summary: 'Descargar reporte PDF de auditoría de ingresos y salidas',
  })
  async getAccessLogsPdf(@Res() res: Response) {
    const buffer = await this.reportsService.generateAccessLogsPdf();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="auditoria-accesos.pdf"',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
