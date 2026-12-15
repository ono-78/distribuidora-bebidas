import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Order } from '../types';

export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState<'summary' | 'payment' | 'success'>(
    'summary',
  );
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'bank' | null>(
    null,
  );
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirmOrder = async () => {
    if (!paymentMethod) return;
    setError('');
    setSubmitting(true);

    try {
      const res = await api.post<Order>('/orders', {
        paymentMethod,
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      });
      setCreatedOrder(res.data);
      clearCart();
      setStep('success');
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'No se pudo procesar tu pedido. Verifica tu sesión y stock disponible.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gray-gradient flex items-center justify-center p-4">
        <div className="w-full max-w-[520px] rounded-[18px] bg-gradient-to-b from-green-500 to-green-600 shadow-2xl flex flex-col items-center justify-between p-8 sm:p-10 text-center space-y-6">
          <div className="space-y-2">
            <CheckCircle2 className="w-16 h-16 text-slate-950 mx-auto" />
            <h1 className="font-extrabold text-3xl sm:text-5xl text-slate-950 leading-tight">
              ¡¡¡Gracias por su compra!!!
            </h1>
            {createdOrder && (
              <p className="text-slate-950 font-semibold">
                Pedido #{createdOrder.id} registrado en MySQL • Total: Bs.{' '}
                {createdOrder.total.toFixed(2)}
              </p>
            )}
          </div>

          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/becc151d6114e312331b43aa12878bc796bfe687?width=1218"
            alt="Compra confirmada"
            className="w-full max-w-[420px] h-auto object-contain"
          />

          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/productos"
              className="px-6 py-2.5 rounded-xl bg-slate-950 text-white font-bold hover:bg-slate-800"
            >
              Volver a Productos
            </Link>
            <Link
              to="/mis-pedidos"
              className="px-6 py-2.5 rounded-xl bg-white/90 text-slate-950 font-bold hover:bg-white"
            >
              Ver Mis Pedidos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gray-gradient flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-3">
            Compra
          </h1>
          <p className="text-slate-500 mb-6">Tu carrito está vacío.</p>
          <Link
            to="/productos"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  if (step === 'summary') {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gray-gradient flex items-center justify-center p-4">
        <div className="w-full max-w-[520px] rounded-2xl bg-white shadow-2xl p-7 sm:p-10 space-y-6">
          <h1 className="font-extrabold text-3xl sm:text-4xl text-slate-900 text-center">
            Resumen de Compra
          </h1>

          <div className="max-h-[280px] overflow-y-auto space-y-3 divide-y divide-slate-200">
            {items.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>{item.name}</span>
                  <span>{item.quantity}x</span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Precio unit: Bs. {item.price}</span>
                  <span>
                    Subtotal: Bs. {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 rounded-xl p-4 flex justify-between items-center">
            <span className="font-bold text-lg text-slate-700">Total:</span>
            <span className="font-extrabold text-2xl text-blue-700">
              Bs. {totalPrice.toFixed(2)}
            </span>
          </div>

          {!user && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm">
              Para confirmar y registrar tu pedido en la base de datos debes{' '}
              <Link to="/login" className="font-bold underline">
                iniciar sesión
              </Link>
              .
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Link
              to="/productos"
              className="w-full text-center px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-xl font-semibold"
            >
              Continuar comprando
            </Link>
            <button
              onClick={() => setStep('payment')}
              disabled={!user}
              className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl font-extrabold text-lg"
            >
              Ir a Pagar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-[600px] rounded-2xl bg-white shadow-2xl p-7 sm:p-10 space-y-6">
        <h1 className="font-extrabold text-3xl sm:text-4xl text-slate-900 text-center">
          Métodos de Pago
        </h1>

        <div className="bg-blue-50 rounded-xl p-4 flex justify-between items-center">
          <span className="font-bold text-lg text-slate-700">
            Total a pagar:
          </span>
          <span className="font-extrabold text-2xl text-blue-700">
            Bs. {totalPrice.toFixed(2)}
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setPaymentMethod('qr')}
            className={`w-full p-5 rounded-xl border-2 text-left transition-all ${
              paymentMethod === 'qr'
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <QrCode className="w-10 h-10 text-blue-600" />
                <div>
                  <h3 className="font-bold text-slate-800">Pago por QR</h3>
                  <p className="text-sm text-slate-600">
                    Escanea el código QR para pago inmediato
                  </p>
                </div>
              </div>
              {paymentMethod === 'qr' && (
                <img
                  src="https://api.builder.io/api/v1/image/assets/TEMP/a0e2a4626294e0cae397e01e280f16108f842007?width=296"
                  alt="Código QR"
                  className="w-24 h-24 object-contain rounded-lg border border-slate-200"
                />
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod('bank')}
            className={`w-full p-5 rounded-xl border-2 text-left transition-all ${
              paymentMethod === 'bank'
                ? 'border-green-600 bg-green-50'
                : 'border-slate-200 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CreditCard className="w-10 h-10 text-green-600" />
                <div>
                  <h3 className="font-bold text-slate-800">
                    Transferencia Bancaria
                  </h3>
                  <p className="text-sm text-slate-600">
                    Transfiere desde tu banca móvil
                  </p>
                </div>
              </div>
              {paymentMethod === 'bank' && (
                <div className="text-right">
                  <p className="text-xs text-slate-600">Banco Bolivia</p>
                  <p className="font-mono font-bold text-slate-800">
                    1234567890
                  </p>
                </div>
              )}
            </div>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setStep('summary')}
            className="w-full px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-xl font-semibold"
          >
            Volver
          </button>
          <button
            type="button"
            onClick={handleConfirmOrder}
            disabled={!paymentMethod || submitting}
            className="w-full px-4 py-3.5 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-extrabold text-lg transition-colors"
          >
            {submitting ? 'Confirmando pedido...' : 'Completar Pago'}
          </button>
        </div>
      </div>
    </div>
  );
}
