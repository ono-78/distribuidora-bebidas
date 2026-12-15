import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';

@Entity({ name: 'orders' })
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId: number | null;

  @Column({ name: 'customer_name', type: 'varchar', length: 150 })
  customerName: string;

  @Column({ name: 'customer_email', type: 'varchar', length: 150 })
  customerEmail: string;

  @Column({ name: 'customer_phone', type: 'varchar', length: 30 })
  customerPhone: string;

  @Column({ name: 'payment_method', type: 'enum', enum: ['qr', 'bank'] })
  paymentMethod: 'qr' | 'bank';

  @Column({
    type: 'enum',
    enum: ['pendiente', 'pagado', 'entregado', 'cancelado'],
    default: 'pagado',
  })
  status: 'pendiente' | 'pagado' | 'entregado' | 'cancelado';

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
    eager: true,
  })
  items: OrderItem[];
}
