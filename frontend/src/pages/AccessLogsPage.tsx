import { useEffect, useState } from 'react';
import { Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, downloadProtectedPdf } from '../services/api';
import { AccessLogItem } from '../types';

export function AccessLogsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AccessLogItem[]>([]);
  const [usuario, setUsuario] = useState('');
  const [evento, setEvento] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get<AccessLogItem[]>('/access-logs', {
        params: {
          usuario: usuario.trim() || undefined,
          evento: evento || undefined,
        },
      });
      setLogs(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evento]);

  const isStaff = user?.role === 'admin' || user?.role === 'operador';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-emerald-400" />
            Log de Acceso (Ingreso y Salida)
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Registro persistido en la tabla <code className="text-amber-300">access_logs</code> y vista <code className="text-amber-300">vista_ingresos_salidas</code> de MySQL (XAMPP): usuario, email, rol, evento, fecha, hora y detalle.
          </p>
        </div>

        {isStaff && (
          <button
            onClick={() =>
              downloadProtectedPdf(
                '/reports/access-logs/pdf',
                'auditoria-accesos.pdf',
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold text-sm"
          >
            <Download className="w-4 h-4" /> Exportar PDF
          </button>
        )}
      </div>

      <div className="bg-slate-900 border border-white/10 rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          placeholder="Filtrar por usuario o email..."
          className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
        />
        <select
          value={evento}
          onChange={(e) => setEvento(e.target.value)}
          className="px-3.5 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
        >
          <option value="">Todos los eventos</option>
          <option value="ingreso">Solo Ingreso</option>
          <option value="salida">Solo Salida</option>
        </select>
        <button
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold text-sm"
        >
          <RefreshCw className="w-4 h-4" /> Buscar
        </button>
      </div>

      <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400">
            Consultando access_logs en MySQL...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            No se encontraron registros de acceso.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 text-slate-400 text-xs uppercase">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Usuario</th>
                <th className="p-3">Evento</th>
                <th className="p-3">Fecha</th>
                <th className="p-3">Hora</th>
                <th className="p-3">IP</th>
                <th className="p-3">Navegador</th>
                <th className="p-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5">
                  <td className="p-3 text-slate-400">{log.id}</td>
                  <td className="p-3">
                    <p className="font-semibold text-white">{log.usuario}</p>
                    <p className="text-xs text-slate-400">
                      {log.email || '—'} • <span className="uppercase text-purple-300">{log.rol || 'cliente'}</span>
                    </p>
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        log.evento === 'ingreso'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-orange-500/20 text-orange-300'
                      }`}
                    >
                      {log.evento}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs text-slate-200 whitespace-nowrap">
                    {log.fecha || new Date(log.fechaHora).toLocaleDateString('es-BO')}
                  </td>
                  <td className="p-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                    {log.hora || new Date(log.fechaHora).toLocaleTimeString('es-BO')}
                  </td>
                  <td className="p-3 font-mono text-xs text-cyan-300">
                    {log.ip}
                  </td>
                  <td className="p-3 text-slate-300">{log.browser}</td>
                  <td className="p-3 text-xs text-slate-300 max-w-xs">
                    {log.detalle || `${log.usuario} (${log.evento})`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
