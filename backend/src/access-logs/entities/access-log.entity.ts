import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'access_logs' })
export class AccessLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId: number | null;

  @Column({ type: 'varchar', length: 150 })
  usuario: string;

  @Column({ type: 'varchar', length: 150, default: '' })
  email: string;

  @Column({ type: 'varchar', length: 50, default: 'cliente' })
  rol: string;

  @Column({ type: 'varchar', length: 64 })
  ip: string;

  @Column({ type: 'enum', enum: ['ingreso', 'salida'] })
  evento: 'ingreso' | 'salida';

  @Column({ type: 'varchar', length: 255, default: '' })
  detalle: string;

  @Column({ type: 'varchar', length: 120 })
  browser: string;

  @Column({ name: 'user_agent', type: 'varchar', length: 500, nullable: true })
  userAgent: string | null;

  @Column({ type: 'date' })
  fecha: string;

  @Column({ type: 'time' })
  hora: string;

  @Column({ name: 'fecha_hora', type: 'datetime' })
  fechaHora: Date;
}
