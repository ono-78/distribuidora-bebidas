import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { Role } from '../users/entities/role.entity';
import { User } from '../users/entities/user.entity';

const INITIAL_PRODUCTS: Array<{
  slug: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: 'energizantes' | 'refrescantes' | 'alcoholicas';
}> = [
  {
    slug: 'monster',
    name: 'Monster',
    description: 'Pack distribuidora Monster Energy de alto rendimiento con taurina y vitaminas B.',
    price: 250,
    stock: 80,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/b5e70d0f18ce4d90488833332be609322b63fb28?width=664',
    category: 'energizantes',
  },
  {
    slug: 'redbull',
    name: 'Red Bull',
    description: 'Pack Red Bull Energy Drink ideal para comercios, oficinas y eventos.',
    price: 205,
    stock: 95,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/f02ba24396745cf94efd346f201af00e0631f50d?width=466',
    category: 'energizantes',
  },
  {
    slug: 'volt',
    name: 'Volt',
    description: 'Bebida energizante Volt presentación distribuidora con sabor intenso.',
    price: 170,
    stock: 110,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/6405ec4bb8b325ccd3d64a6554c3a769178d174b?width=360',
    category: 'energizantes',
  },
  {
    slug: 'trimalta',
    name: 'Trimalta',
    description: 'Bebida nutritiva y energizante natural sin alcohol a base de malta.',
    price: 60,
    stock: 140,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/61cadd8e6b723c12db2711ef448ec550b9a186ec?width=466',
    category: 'energizantes',
  },
  {
    slug: 'powerade',
    name: 'Power Ade',
    description: 'Bebida isotónica hidratante Powerade para reposición de electrolitos.',
    price: 121,
    stock: 100,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/7c018dd407031c27ffd26059558ca31375a005de?width=334',
    category: 'energizantes',
  },
  {
    slug: 'black',
    name: 'Black',
    description: 'Energizante Black de alta concentración para jornadas exigentes.',
    price: 102,
    stock: 75,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/c225769b0bd2a80cf921f4d2a923c65186fa3352?width=426',
    category: 'energizantes',
  },
  {
    slug: 'ciclon',
    name: 'Ciclon',
    description: 'Energizante clásico Ciclón en formato económico para distribución rápida.',
    price: 39,
    stock: 160,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/67e2d488fe33ae2c31c8e673b2b6e245c5ad3713?width=396',
    category: 'energizantes',
  },
  {
    slug: 'amper',
    name: 'Amper',
    description: 'Bebida energizante Amper con fórmula refrescante de larga duración.',
    price: 115,
    stock: 90,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/302dfdd409b7e50bdff4284b791865ec02e4c153?width=356',
    category: 'energizantes',
  },
  {
    slug: 'coca',
    name: 'Coca Cola',
    description: 'Paquete de Coca-Cola original sabor clásico para consumo familiar y eventos.',
    price: 65,
    stock: 180,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/4ae88a2198103f8e55c9eba9e8c779abfaeca285?width=388',
    category: 'refrescantes',
  },
  {
    slug: 'fanta',
    name: 'Fanta',
    description: 'Refresco burbujeante sabor naranja en presentación distribuidora.',
    price: 65,
    stock: 150,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/4e2ca3e2dcb52d6df29f05a7ebe86f97391495d4?width=327',
    category: 'refrescantes',
  },
  {
    slug: 'sprite',
    name: 'Sprite',
    description: 'Gaseosa lima-limón refrescante sin cafeína.',
    price: 65,
    stock: 145,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/fa1f0ed457d4f240178422abb9fc8d54d9ffe22b?width=331',
    category: 'refrescantes',
  },
  {
    slug: 'pepsi2l',
    name: 'Pepsi 2L',
    description: 'Paquete familiar Pepsi 2 Litros ideal para restaurantes y reuniones.',
    price: 50,
    stock: 130,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/1b42d86bbd35189e65e1b3ff3a6894550bfc91f9?width=400',
    category: 'refrescantes',
  },
  {
    slug: 'cocaquina2l',
    name: 'Coca Quina 2L',
    description: 'Tradicional refresco nacional Coca Quina 2L con extracto natural.',
    price: 48,
    stock: 120,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/73f5cf8f3916ba7223436b99b75ba08d8ab5fa2f?width=313',
    category: 'refrescantes',
  },
  {
    slug: 'salvietti2l',
    name: 'Salvietti 2L',
    description: 'Clásico sabor boliviano de papaya Salvietti en envase de 2 Litros.',
    price: 48,
    stock: 125,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/82ad50cd448652240a61c21135a744d1d7fc7f6f?width=128',
    category: 'refrescantes',
  },
  {
    slug: 'simba2l',
    name: 'Simba 2L',
    description: 'Refresco Simba 2L con gran variedad de sabores frutales.',
    price: 50,
    stock: 115,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/094f189db59d717a0ca12fa4ca0f78ddc96d9568?width=400',
    category: 'refrescantes',
  },
  {
    slug: 'delvalle2l',
    name: 'Del Valle 2L',
    description: 'Jugo néctar Del Valle 2L con pulpa de fruta seleccionada.',
    price: 72,
    stock: 100,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/0b2cec2d8107038ab040d8a027d5233559534fb3?width=371',
    category: 'refrescantes',
  },
  {
    slug: 'pacena',
    name: 'Paceña',
    description: 'Cerveza Paceña Pilsener tradicional boliviana, caja distribuidora.',
    price: 105,
    stock: 120,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/84b75f4ae03961a360329f5467afd7c44baf058c?width=408',
    category: 'alcoholicas',
  },
  {
    slug: 'fourloko',
    name: 'Four Loko',
    description: 'Bebida saborizada con alcohol Four Loko de alta demanda juvenil.',
    price: 160,
    stock: 70,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/ed13f71d1ae479cf1e0152681759d072cfc37fc7?width=374',
    category: 'alcoholicas',
  },
  {
    slug: 'golden',
    name: 'Golden',
    description: 'Cerveza Golden ligera y refrescante para eventos masivos.',
    price: 60,
    stock: 135,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/dd56ca3be54244797210584e3a59275f4091866a?width=502',
    category: 'alcoholicas',
  },
  {
    slug: 'bock',
    name: 'Bock',
    description: 'Cerveza oscura Bock con notas tostadas y cuerpo intenso.',
    price: 60,
    stock: 90,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/ae8914c02de39bb0ed22f20b18a688f5f3823d21?width=374',
    category: 'alcoholicas',
  },
  {
    slug: 'huari',
    name: 'Huari',
    description: 'Cerveza premium Huari elaborada con agua pura de vertiente.',
    price: 130,
    stock: 85,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/132d835e667badbfb4ca4adf4cfcaa9e936544d7?width=332',
    category: 'alcoholicas',
  },
  {
    slug: 'casareal',
    name: 'Casa Real',
    description: 'Singani Casa Real etiqueta negra/roja destilado de uva moscatel.',
    price: 450,
    stock: 45,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/909affd4d93c7e198014256c1e0248034f435c04?width=264',
    category: 'alcoholicas',
  },
  {
    slug: 'lix2l',
    name: 'Lix 2L',
    description: 'Bebida preparada Lix 2L lista para compartir en celebraciones.',
    price: 65,
    stock: 95,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/f5d999137fbfe9e1ef038021e10450956b3b3e33?width=358',
    category: 'alcoholicas',
  },
  {
    slug: 'vinokilimanjaro',
    name: 'Vino Kilimanjaro',
    description: 'Vino seleccionado Kilimanjaro ideal para cenas y brindis.',
    price: 220,
    stock: 60,
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/5658021f846cb43cbc096bd0a9f39c14f2ecb994?width=344',
    category: 'alcoholicas',
  },
];

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Role)
    private readonly rolesRepo: Repository<Role>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  async onModuleInit() {
    try {
      await this.ensureRoles();
      await this.ensureUsers();
      await this.ensureProducts();
    } catch (err) {
      this.logger.warn(
        `Seed automático omitido (verifica si MySQL ya ejecutó init.sql): ${(err as Error).message}`,
      );
    }
  }

  private async ensureRoles() {
    const defaults = [
      {
        name: 'admin',
        description: 'Administrador con acceso total a inventario, reportes y logs',
      },
      {
        name: 'operador',
        description: 'Operador de distribuidora con gestión de pedidos y reportes',
      },
      {
        name: 'cliente',
        description: 'Cliente mayorista/minorista que realiza compras en línea',
      },
    ];
    for (const r of defaults) {
      const exists = await this.rolesRepo.findOne({ where: { name: r.name } });
      if (!exists) {
        await this.rolesRepo.save(this.rolesRepo.create(r));
      }
    }
  }

  private async ensureUsers() {
    const count = await this.usersRepo.count();
    if (count > 0) return;

    const adminRole = await this.rolesRepo.findOne({ where: { name: 'admin' } });
    const opRole = await this.rolesRepo.findOne({ where: { name: 'operador' } });
    const cliRole = await this.rolesRepo.findOne({ where: { name: 'cliente' } });
    if (!adminRole || !opRole || !cliRole) return;

    const defaults = [
      {
        nombre: 'Administrador General',
        email: 'admin@bebidas.bo',
        telefono: '+591 70000001',
        passwordHash: await bcrypt.hash('Admin123!', 10),
        passwordStrength: 'fuerte' as const,
        roleId: adminRole.id,
      },
      {
        nombre: 'Operador Logístico',
        email: 'operador@bebidas.bo',
        telefono: '+591 70000002',
        passwordHash: await bcrypt.hash('Operador123!', 10),
        passwordStrength: 'fuerte' as const,
        roleId: opRole.id,
      },
      {
        nombre: 'Cliente Demo',
        email: 'cliente@bebidas.bo',
        telefono: '+591 70000003',
        passwordHash: await bcrypt.hash('Cliente123!', 10),
        passwordStrength: 'fuerte' as const,
        roleId: cliRole.id,
      },
    ];

    for (const u of defaults) {
      await this.usersRepo.save(this.usersRepo.create({ ...u, activo: true }));
    }
  }

  private async ensureProducts() {
    const count = await this.productsRepo.count({ withDeleted: true });
    if (count > 0) return;

    for (const item of INITIAL_PRODUCTS) {
      await this.productsRepo.save(
        this.productsRepo.create({ ...item, activo: true }),
      );
    }
  }
}
