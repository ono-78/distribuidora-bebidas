import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccessLog } from './entities/access-log.entity';

export interface AccessLogFilter {
  usuario?: string;
  evento?: 'ingreso' | 'salida';
  from?: string;
  to?: string;
  limit?: number;
  onlyUserId?: number;
}

@Injectable()
export class AccessLogsService {
  constructor(
    @InjectRepository(AccessLog)
    private readonly accessLogRepo: Repository<AccessLog>,
  ) {}

  private formatLocalDateAndTime(date: Date): { fecha: string; hora: string } {
    const pad = (n: number) => String(n).padStart(2, '0');
    const fecha = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const hora = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    return { fecha, hora };
  }

  async recordEvent(params: {
    userId?: number | null;
    usuario: string;
    email?: string;
    rol?: string;
    ip: string;
    evento: 'ingreso' | 'salida';
    browser: string;
    userAgent?: string | null;
    at?: Date;
  }): Promise<AccessLog> {
    const now = params.at || new Date();
    const { fecha, hora } = this.formatLocalDateAndTime(now);
    const email = (params.email || '').trim();
    const rol = (params.rol || 'cliente').trim();
    const accionTexto =
      params.evento === 'ingreso' ? 'INGRESÓ al sistema' : 'SALIÓ del sistema';
    const identidad = email ? `${params.usuario} (${email})` : params.usuario;
    const detalle = `El usuario ${identidad} ${accionTexto} el ${fecha} a las ${hora}`;

    const entry = this.accessLogRepo.create({
      userId: params.userId ?? null,
      usuario: params.usuario,
      email,
      rol,
      ip: params.ip,
      evento: params.evento,
      detalle,
      browser: params.browser,
      userAgent: params.userAgent ?? null,
      fecha,
      hora,
      fechaHora: now,
    });
    return this.accessLogRepo.save(entry);
  }

  async findAll(filter: AccessLogFilter = {}): Promise<AccessLog[]> {
    const qb = this.accessLogRepo
      .createQueryBuilder('log')
      .orderBy('log.fechaHora', 'DESC')
      .addOrderBy('log.id', 'DESC');

    if (filter.onlyUserId) {
      qb.andWhere('log.userId = :onlyUserId', {
        onlyUserId: filter.onlyUserId,
      });
    }

    if (filter.usuario && filter.usuario.trim()) {
      qb.andWhere(
        '(LOWER(log.usuario) LIKE :usuario OR LOWER(log.email) LIKE :usuario)',
        {
          usuario: `%${filter.usuario.trim().toLowerCase()}%`,
        },
      );
    }

    if (filter.evento === 'ingreso' || filter.evento === 'salida') {
      qb.andWhere('log.evento = :evento', { evento: filter.evento });
    }

    if (filter.from) {
      qb.andWhere('log.fechaHora >= :from', { from: filter.from });
    }

    if (filter.to) {
      qb.andWhere('log.fechaHora <= :to', { to: `${filter.to} 23:59:59` });
    }

    const limit = Math.min(Math.max(Number(filter.limit) || 100, 1), 500);
    qb.take(limit);

    return qb.getMany();
  }

  async getStatsByDay(): Promise<
    Array<{ date: string; ingresos: number; salidas: number }>
  > {
    const rows = await this.accessLogRepo.query(`
      SELECT
        DATE_FORMAT(fecha_hora, '%Y-%m-%d') AS date,
        SUM(CASE WHEN evento = 'ingreso' THEN 1 ELSE 0 END) AS ingresos,
        SUM(CASE WHEN evento = 'salida' THEN 1 ELSE 0 END) AS salidas
      FROM access_logs
      GROUP BY DATE_FORMAT(fecha_hora, '%Y-%m-%d')
      ORDER BY date ASC
      LIMIT 14
    `);

    return rows.map((r: any) => ({
      date: String(r.date),
      ingresos: Number(r.ingresos || 0),
      salidas: Number(r.salidas || 0),
    }));
  }
}
