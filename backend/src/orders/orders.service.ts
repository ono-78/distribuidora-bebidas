import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async create(authUser: AuthenticatedUser, dto: CreateOrderDto) {
    const dbUser = await this.usersRepo.findOne({
      where: { id: authUser.id },
    });

    return this.dataSource.transaction(async (manager) => {
      const productRepo = manager.getRepository(Product);
      const orderRepo = manager.getRepository(Order);
      const itemRepo = manager.getRepository(OrderItem);

      let total = 0;
      const preparedItems: Array<{
        productId: number;
        productName: string;
        unitPrice: number;
        quantity: number;
        subtotal: number;
      }> = [];

      for (const reqItem of dto.items) {
        const product = await productRepo.findOne({
          where: { id: reqItem.productId },
        });
        if (!product || !product.activo) {
          throw new NotFoundException(
            `El producto con ID ${reqItem.productId} no está disponible.`,
          );
        }
        if (product.stock < reqItem.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para "${product.name}". Disponible: ${product.stock}.`,
          );
        }

        const unitPrice = Number(product.price);
        const subtotal = Number((unitPrice * reqItem.quantity).toFixed(2));
        total += subtotal;

        product.stock -= reqItem.quantity;
        await productRepo.save(product);

        preparedItems.push({
          productId: product.id,
          productName: product.name,
          unitPrice,
          quantity: reqItem.quantity,
          subtotal,
        });
      }

      const order = orderRepo.create({
        userId: authUser.id,
        customerName:
          dto.customerName?.trim() || dbUser?.nombre || authUser.nombre,
        customerEmail:
          dto.customerEmail?.trim() || dbUser?.email || authUser.email,
        customerPhone:
          dto.customerPhone?.trim() || dbUser?.telefono || '+591 70000000',
        paymentMethod: dto.paymentMethod,
        status: 'pagado',
        total: Number(total.toFixed(2)),
      });

      const savedOrder = await orderRepo.save(order);

      const itemEntities = preparedItems.map((pi) =>
        itemRepo.create({
          orderId: savedOrder.id,
          productId: pi.productId,
          productName: pi.productName,
          unitPrice: pi.unitPrice,
          quantity: pi.quantity,
          subtotal: pi.subtotal,
        }),
      );
      await itemRepo.save(itemEntities);

      const fullOrder = await orderRepo.findOne({
        where: { id: savedOrder.id },
        relations: ['items'],
      });
      return this.formatOrder(fullOrder!);
    });
  }

  async findMine(userId: number) {
    const orders = await this.ordersRepo.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    return orders.map((o) => this.formatOrder(o));
  }

  async findAll() {
    const orders = await this.ordersRepo.find({
      relations: ['items'],
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    return orders.map((o) => this.formatOrder(o));
  }

  private formatOrder(order: Order) {
    return {
      ...order,
      total: Number(order.total),
      items: (order.items || []).map((i) => ({
        ...i,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
      })),
    };
  }
}
