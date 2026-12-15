import { useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { api } from '../services/api';
import { Order } from '../types';

export function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Order[]>('/orders/mine')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Receipt className="w-7 h-7 text-orange-400" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Mis Pedidos
        </h1>
      </div>

      {loading ? (
        <div className="text-slate-300">Cargando pedidos...</div>
      ) : orders.length === 0 ? (
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-10 text-center text-slate-400">
          Aún no realizaste pedidos.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-slate-900 border border-white/10 rounded-2xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="font-bold text-white text-lg">
                    Pedido #{order.id}
                  </span>
                  <p className="text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleString('es-BO')} • Pago:{' '}
                    {order.paymentMethod === 'qr' ? 'QR' : 'Transferencia'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 mr-2 uppercase">
                    {order.status}
                  </span>
                  <span className="text-xl font-extrabold text-amber-400">
                    Bs. {order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between bg-slate-950/60 px-3 py-2 rounded-lg text-slate-300"
                  >
                    <span>
                      {item.quantity}x {item.productName}
                    </span>
                    <span className="font-semibold text-white">
                      Bs. {item.subtotal.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
