import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  private toSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  async findAll(filters: {
    category?: string;
    search?: string;
    status?: 'active' | 'deleted' | 'all';
  }) {
    const status = filters.status || 'active';
    const qb = this.productsRepo
      .createQueryBuilder('product')
      .withDeleted()
      .orderBy('product.id', 'ASC');

    if (status === 'active') {
      qb.andWhere('product.deletedAt IS NULL').andWhere(
        'product.activo = :activo',
        { activo: true },
      );
    } else if (status === 'deleted') {
      qb.andWhere(
        '(product.deletedAt IS NOT NULL OR product.activo = :activo)',
        { activo: false },
      );
    }

    if (filters.category && filters.category !== 'all') {
      qb.andWhere('product.category = :category', {
        category: filters.category,
      });
    }

    if (filters.search && filters.search.trim()) {
      const q = `%${filters.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(product.name) LIKE :q OR LOWER(product.slug) LIKE :q OR LOWER(COALESCE(product.description, "")) LIKE :q)',
        { q },
      );
    }

    const items = await qb.getMany();
    return items.map((p) => ({
      ...p,
      price: Number(p.price),
    }));
  }

  async findOneByIdOrSlug(idOrSlug: string) {
    const isNumeric = /^\d+$/.test(idOrSlug);
    const product = await this.productsRepo.findOne({
      where: isNumeric ? { id: Number(idOrSlug) } : { slug: idOrSlug },
      withDeleted: true,
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado.');
    }

    return {
      ...product,
      price: Number(product.price),
    };
  }

  async create(dto: CreateProductDto) {
    const baseSlug = this.toSlug(dto.slug || dto.name);
    let slug = baseSlug || `bebida-${Date.now()}`;

    const existing = await this.productsRepo.findOne({
      where: { slug },
      withDeleted: true,
    });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const conflict = await this.productsRepo.findOne({
      where: { slug },
      withDeleted: true,
    });
    if (conflict) {
      throw new ConflictException('Ya existe un producto con ese slug.');
    }

    const entity = this.productsRepo.create({
      slug,
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      price: dto.price,
      stock: dto.stock,
      image: dto.image.trim(),
      category: dto.category,
      activo: true,
      deletedAt: null,
    });

    const saved = await this.productsRepo.save(entity);
    return { ...saved, price: Number(saved.price) };
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.productsRepo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!product) {
      throw new NotFoundException('Producto no encontrado.');
    }

    if (dto.name !== undefined) product.name = dto.name.trim();
    if (dto.description !== undefined)
      product.description = dto.description.trim() || null;
    if (dto.price !== undefined) product.price = dto.price;
    if (dto.stock !== undefined) product.stock = dto.stock;
    if (dto.image !== undefined) product.image = dto.image.trim();
    if (dto.category !== undefined) product.category = dto.category;
    if (dto.slug !== undefined && dto.slug.trim()) {
      product.slug = this.toSlug(dto.slug);
    }

    const saved = await this.productsRepo.save(product);
    return { ...saved, price: Number(saved.price) };
  }

  async softDelete(id: number) {
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(
        'Producto no encontrado o ya eliminado lógicamente.',
      );
    }

    product.activo = false;
    await this.productsRepo.save(product);
    await this.productsRepo.softDelete(id);

    const updated = await this.productsRepo.findOne({
      where: { id },
      withDeleted: true,
    });

    return {
      message: `Producto "${product.name}" eliminado lógicamente (conservado en MySQL).`,
      product: updated
        ? { ...updated, price: Number(updated.price) }
        : null,
    };
  }

  async restore(id: number) {
    const product = await this.productsRepo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!product) {
      throw new NotFoundException('Producto no encontrado.');
    }

    await this.productsRepo.restore(id);
    product.activo = true;
    product.deletedAt = null;
    const saved = await this.productsRepo.save(product);

    return {
      message: `Producto "${saved.name}" restaurado exitosamente.`,
      product: { ...saved, price: Number(saved.price) },
    };
  }
}
