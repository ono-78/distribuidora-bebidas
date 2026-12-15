import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import PDFDocument = require('pdfkit');
import { AccessLog } from '../access-logs/entities/access-log.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';

const CATEGORY_LABELS: Record<string, string> = {
  energizantes: 'Energizantes',
  refrescantes: 'Refrescantes',
  alcoholicas: 'Alcohólicas',
};

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    @InjectRepository(AccessLog)
    private readonly accessLogsRepo: Repository<AccessLog>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async getStats() {
    const allProducts = await this.productsRepo.find({ withDeleted: true });
    const activeProducts = allProducts.filter(
      (p) => p.activo && !p.deletedAt,
    );
    const deletedProducts = allProducts.filter(
      (p) => !p.activo || Boolean(p.deletedAt),
    );

    const orders = await this.ordersRepo.find({ relations: ['items'] });
    const totalSales = orders.reduce((acc, o) => acc + Number(o.total), 0);

    const totalUsers = await this.usersRepo.count();
    const logs = await this.accessLogsRepo.find();
    const totalIngresos = logs.filter((l) => l.evento === 'ingreso').length;
    const totalSalidas = logs.filter((l) => l.evento === 'salida').length;

    const categoryMap = new Map<
      string,
      { count: number; totalPrice: number; totalStock: number }
    >();
    for (const cat of ['energizantes', 'refrescantes', 'alcoholicas']) {
      categoryMap.set(cat, { count: 0, totalPrice: 0, totalStock: 0 });
    }
    for (const p of activeProducts) {
      const entry = categoryMap.get(p.category) || {
        count: 0,
        totalPrice: 0,
        totalStock: 0,
      };
      entry.count += 1;
      entry.totalPrice += Number(p.price);
      entry.totalStock += Number(p.stock);
      categoryMap.set(p.category, entry);
    }

    const productsByCategory = Array.from(categoryMap.entries()).map(
      ([category, val]) => ({
        category,
        label: CATEGORY_LABELS[category] || category,
        count: val.count,
        avgPrice:
          val.count > 0 ? Number((val.totalPrice / val.count).toFixed(2)) : 0,
        totalStock: val.totalStock,
      }),
    );

    const productCategoryById = new Map<number, string>();
    for (const p of allProducts) {
      productCategoryById.set(p.id, p.category);
    }

    const salesCatMap = new Map<
      string,
      { unitsSold: number; revenue: number }
    >();
    for (const cat of ['energizantes', 'refrescantes', 'alcoholicas']) {
      salesCatMap.set(cat, { unitsSold: 0, revenue: 0 });
    }

    const paymentMap = new Map<string, { count: number; revenue: number }>([
      ['qr', { count: 0, revenue: 0 }],
      ['bank', { count: 0, revenue: 0 }],
    ]);

    for (const order of orders) {
      const pm = paymentMap.get(order.paymentMethod) || {
        count: 0,
        revenue: 0,
      };
      pm.count += 1;
      pm.revenue += Number(order.total);
      paymentMap.set(order.paymentMethod, pm);

      for (const item of order.items || []) {
        const cat =
          (item.productId && productCategoryById.get(item.productId)) ||
          'refrescantes';
        const sCat = salesCatMap.get(cat) || { unitsSold: 0, revenue: 0 };
        sCat.unitsSold += Number(item.quantity);
        sCat.revenue += Number(item.subtotal);
        salesCatMap.set(cat, sCat);
      }
    }

    const salesByCategory = Array.from(salesCatMap.entries()).map(
      ([category, val]) => ({
        category,
        label: CATEGORY_LABELS[category] || category,
        unitsSold: val.unitsSold,
        revenue: Number(val.revenue.toFixed(2)),
      }),
    );

    const salesByPaymentMethod = Array.from(paymentMap.entries()).map(
      ([method, val]) => ({
        method,
        label: method === 'qr' ? 'Pago por QR' : 'Transferencia Bancaria',
        count: val.count,
        revenue: Number(val.revenue.toFixed(2)),
      }),
    );

    const accessRows = await this.accessLogsRepo.query(`
      SELECT
        DATE_FORMAT(fecha_hora, '%Y-%m-%d') AS date,
        SUM(CASE WHEN evento = 'ingreso' THEN 1 ELSE 0 END) AS ingresos,
        SUM(CASE WHEN evento = 'salida' THEN 1 ELSE 0 END) AS salidas
      FROM access_logs
      GROUP BY DATE_FORMAT(fecha_hora, '%Y-%m-%d')
      ORDER BY date ASC
      LIMIT 14
    `);

    const accessByDay = accessRows.map((r: any) => ({
      date: String(r.date),
      ingresos: Number(r.ingresos || 0),
      salidas: Number(r.salidas || 0),
    }));

    return {
      summary: {
        activeProducts: activeProducts.length,
        deletedProducts: deletedProducts.length,
        totalOrders: orders.length,
        totalSales: Number(totalSales.toFixed(2)),
        totalUsers,
        totalIngresos,
        totalSalidas,
      },
      productsByCategory,
      salesByCategory,
      salesByPaymentMethod,
      accessByDay,
    };
  }

  async generateCatalogPdf(): Promise<Buffer> {
    const products = await this.productsRepo.find({
      withDeleted: true,
      order: { category: 'ASC', id: 'ASC' },
    });

    const activeList = products.filter((p) => p.activo && !p.deletedAt);
    const inventoryValue = activeList.reduce(
      (sum, p) => sum + Number(p.price) * Number(p.stock),
      0,
    );

    return this.buildPdfBuffer(
      'Reporte Oficial de Catálogo e Inventario',
      `Productos activos: ${activeList.length} | Eliminados lógicamente: ${products.length - activeList.length} | Valor inventario activo: Bs. ${inventoryValue.toFixed(2)}`,
      (doc) => {
        this.drawTableHeader(doc, [
          { label: 'ID', x: 40, w: 30 },
          { label: 'Bebida', x: 75, w: 145 },
          { label: 'Categoría', x: 225, w: 95 },
          { label: 'Precio (Bs.)', x: 325, w: 75 },
          { label: 'Stock', x: 405, w: 50 },
          { label: 'Estado', x: 460, w: 95 },
        ]);

        let y = doc.y + 6;
        for (const p of products) {
          if (y > 740) {
            doc.addPage();
            y = 50;
          }
          const isActive = p.activo && !p.deletedAt;
          doc
            .fontSize(9)
            .fillColor(isActive ? '#111827' : '#991b1b')
            .text(String(p.id), 40, y, { width: 30 })
            .text(p.name, 75, y, { width: 145 })
            .text(CATEGORY_LABELS[p.category] || p.category, 225, y, {
              width: 95,
            })
            .text(`Bs. ${Number(p.price).toFixed(2)}`, 325, y, { width: 75 })
            .text(String(p.stock), 405, y, { width: 50 })
            .text(isActive ? 'Activo' : 'Eliminado (Lógico)', 460, y, {
              width: 95,
            });
          y += 20;
        }
      },
    );
  }

  async generateOrdersPdf(): Promise<Buffer> {
    const orders = await this.ordersRepo.find({
      relations: ['items'],
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    const totalSales = orders.reduce((sum, o) => sum + Number(o.total), 0);

    return this.buildPdfBuffer(
      'Reporte de Pedidos y Ventas',
      `Total de pedidos: ${orders.length} | Monto total recaudado: Bs. ${totalSales.toFixed(2)}`,
      (doc) => {
        this.drawTableHeader(doc, [
          { label: 'Pedido', x: 40, w: 45 },
          { label: 'Cliente', x: 90, w: 145 },
          { label: 'Pago', x: 240, w: 85 },
          { label: 'Ítems', x: 330, w: 45 },
          { label: 'Total (Bs.)', x: 380, w: 80 },
          { label: 'Fecha', x: 465, w: 90 },
        ]);

        let y = doc.y + 6;
        for (const o of orders) {
          if (y > 740) {
            doc.addPage();
            y = 50;
          }
          const dateStr = new Date(o.createdAt).toLocaleString('es-BO');
          doc
            .fontSize(9)
            .fillColor('#111827')
            .text(`#${o.id}`, 40, y, { width: 45 })
            .text(o.customerName, 90, y, { width: 145 })
            .text(o.paymentMethod === 'qr' ? 'QR' : 'Transferencia', 240, y, {
              width: 85,
            })
            .text(String((o.items || []).length), 330, y, { width: 45 })
            .text(`Bs. ${Number(o.total).toFixed(2)}`, 380, y, { width: 80 })
            .text(dateStr, 465, y, { width: 90 });
          y += 22;
        }
      },
    );
  }

  async generateAccessLogsPdf(): Promise<Buffer> {
    const logs = await this.accessLogsRepo.find({
      order: { fechaHora: 'DESC', id: 'DESC' },
      take: 150,
    });

    return this.buildPdfBuffer(
      'Reporte de Auditoría de Accesos (Ingreso y Salida)',
      `Registros mostrados: ${logs.length} | Control de sesiones en MySQL`,
      (doc) => {
        this.drawTableHeader(doc, [
          { label: 'Usuario', x: 40, w: 165 },
          { label: 'IP', x: 210, w: 75 },
          { label: 'Evento', x: 290, w: 55 },
          { label: 'Navegador', x: 350, w: 115 },
          { label: 'Fecha y Hora', x: 470, w: 90 },
        ]);

        let y = doc.y + 6;
        for (const log of logs) {
          if (y > 740) {
            doc.addPage();
            y = 50;
          }
          const userLabel = log.email
            ? `${log.usuario} (${log.email})`
            : log.usuario;
          const dateStr =
            log.fecha && log.hora
              ? `${log.fecha} ${log.hora}`
              : new Date(log.fechaHora).toLocaleString('es-BO');
          doc
            .fontSize(8.5)
            .fillColor(log.evento === 'ingreso' ? '#065f46' : '#9a3412')
            .text(userLabel, 40, y, { width: 165 })
            .text(log.ip, 210, y, { width: 75 })
            .text(log.evento.toUpperCase(), 290, y, { width: 55 })
            .text(log.browser, 350, y, { width: 115 })
            .text(dateStr, 470, y, { width: 90 });
          y += 24;
        }
      },
    );
  }

  private drawTableHeader(
    doc: PDFKit.PDFDocument,
    columns: Array<{ label: string; x: number; w: number }>,
  ) {
    const y = doc.y;
    doc.rect(35, y - 4, 525, 20).fill('#1e293b');
    doc.fillColor('#ffffff').fontSize(9.5).font('Helvetica-Bold');
    for (const col of columns) {
      doc.text(col.label, col.x, y + 1, { width: col.w });
    }
    doc.font('Helvetica').fillColor('#111827');
    doc.y = y + 20;
  }

  private buildPdfBuffer(
    title: string,
    subtitle: string,
    renderBody: (doc: PDFKit.PDFDocument) => void,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc
        .fontSize(18)
        .font('Helvetica-Bold')
        .fillColor('#0f172a')
        .text('DISTRIBUIDORA DE BEBIDAS', { align: 'left' });

      doc
        .fontSize(13)
        .fillColor('#ea580c')
        .text(title, { align: 'left' });

      doc
        .fontSize(9.5)
        .font('Helvetica')
        .fillColor('#475569')
        .text(`${subtitle}`)
        .text(`Generado el: ${new Date().toLocaleString('es-BO')}`);

      doc.moveDown(1);
      renderBody(doc);
      doc.end();
    });
  }
}
