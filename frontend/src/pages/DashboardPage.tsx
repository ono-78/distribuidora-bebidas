import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Download,
  FileText,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { api, downloadProtectedPdf } from '../services/api';
import { DashboardStats } from '../types';

const PIE_COLORS = ['#22c55e', '#f97316', '#a855f7'];

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<DashboardStats>('/reports/stats')
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (endpoint: string, filename: string) => {
    setDownloading(filename);
    try {
      await downloadProtectedPdf(endpoint, filename);
    } finally {
      setDownloading(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-8 text-slate-300">
        Cargando estadísticas desde MySQL...
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="max-w-7xl mx-auto p-8 text-red-300">
        No se pudieron cargar las estadísticas.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            Dashboard Estadístico y Reportes PDF
          </h1>
          <p className="text-slate-400 text-sm">
            Indicadores en tiempo real conectados a MySQL (XAMPP)
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() =>
              handleDownload('/reports/catalog/pdf', 'catalogo-bebidas.pdf')
            }
            disabled={downloading !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold text-xs sm:text-sm"
          >
            <Download className="w-4 h-4" />
            PDF Catálogo
          </button>
          <button
            onClick={() =>
              handleDownload('/reports/orders/pdf', 'reporte-ventas.pdf')
            }
            disabled={downloading !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs sm:text-sm"
          >
            <FileText className="w-4 h-4" />
            PDF Ventas
          </button>
          <button
            onClick={() =>
              handleDownload(
                '/reports/access-logs/pdf',
                'auditoria-accesos.pdf',
              )
            }
            disabled={downloading !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs sm:text-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            PDF Accesos
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Productos Activos</span>
            <Package className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">
            {stats.summary.activeProducts}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Eliminados lógicos: {stats.summary.deletedProducts}
          </p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Ventas Totales</span>
            <ShoppingBag className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold text-amber-400 mt-2">
            Bs. {stats.summary.totalSales.toFixed(2)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {stats.summary.totalOrders} pedidos registrados
          </p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Usuarios Registrados</span>
            <Users className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">
            {stats.summary.totalUsers}
          </p>
          <p className="text-xs text-slate-400 mt-1">Roles y bcrypt activos</p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Eventos de Acceso</span>
            <ShieldCheck className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-3xl font-extrabold text-white mt-2">
            {stats.summary.totalIngresos + stats.summary.totalSalidas}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {stats.summary.totalIngresos} ingresos / {stats.summary.totalSalidas}{' '}
            salidas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">
            Stock e Inventario por Categoría
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.productsByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="label" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar
                  dataKey="totalStock"
                  name="Stock Total (u.)"
                  fill="#f97316"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="avgPrice"
                  name="Precio Promedio (Bs.)"
                  fill="#38bdf8"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">
            Ingresos por Categoría (Bs.)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.salesByCategory}
                  dataKey="revenue"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ label, revenue }) => `${label}: Bs.${revenue}`}
                >
                  {stats.salesByCategory.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">
            Auditoría de Accesos: Ingresos vs Salidas por Día
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.accessByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar
                  dataKey="ingresos"
                  name="Ingresos"
                  fill="#22c55e"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="salidas"
                  name="Salidas"
                  fill="#ef4444"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
