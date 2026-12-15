import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { ProductsService } from './products.service';

@ApiTags('Productos (CRUD con Eliminación Lógica)')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary:
      'Listar productos con filtro por categoría, búsqueda y estado lógico (active | deleted | all)',
  })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['active', 'deleted', 'all'],
  })
  findAll(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('status') status?: 'active' | 'deleted' | 'all',
  ) {
    return this.productsService.findAll({ category, search, status });
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Obtener detalle de bebida por ID o slug' })
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.productsService.findOneByIdOrSlug(idOrSlug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'operador')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear nueva bebida (admin/operador)' })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'operador')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar datos de bebida (admin/operador)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'operador')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Eliminación lógica de bebida (marca deleted_at y activo=false sin borrar de MySQL)',
  })
  softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.softDelete(id);
  }

  @Patch(':id/restore')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'operador')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Restaurar bebida eliminada lógicamente (admin/operador)',
  })
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.restore(id);
  }
}
