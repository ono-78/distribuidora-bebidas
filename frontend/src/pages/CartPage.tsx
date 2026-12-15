import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';

export function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-900 to-black p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/productos"
            className="flex items-center gap-2 text-white hover:text-orange-300 font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Mi Carrito
          </h1>
          <div className="w-16" />
        </div>

        {items.length === 0 ? (
          <div className="bg-white/10 backdrop-blur rounded-2xl p-12 text-center border border-white/10">
            <p className="text-slate-300 text-xl mb-6">Tu carrito está vacío</p>
            <Link
              to="/productos"
              className="inline-block px-6 py-3 bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold rounded-xl"
            >
              Continuar comprando
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur rounded-2xl overflow-hidden border border-white/10">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 border-b border-white/10 last:border-b-0 hover:bg-white/5"
                >
                  <div className="flex items-center gap-4">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-contain rounded-xl bg-slate-800 p-1"
                    />
                    <div>
                      <h3 className="text-white font-bold text-lg">
                        {item.name}
                      </h3>
                      <p className="text-slate-400 text-sm">
                        {item.quantity} x Bs. {item.price} ={' '}
                        <span className="text-amber-300 font-semibold">
                          Bs. {(item.price * item.quantity).toFixed(2)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-white font-bold w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-2 p-2 hover:bg-red-500/20 rounded-lg"
                      aria-label={`Eliminar ${item.name}`}
                    >
                      <Trash2 className="text-red-400 w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <span className="text-white/80 text-lg">Subtotal:</span>
                <span className="text-white text-2xl font-bold">
                  Bs. {totalPrice.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between pb-4 border-b border-blue-400/40">
                <span className="text-white/80 text-lg">Envío:</span>
                <span className="text-emerald-300 font-bold text-lg">
                  Gratis
                </span>
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="text-white text-xl font-bold">Total:</span>
                <span className="text-white text-3xl font-extrabold">
                  Bs. {totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-4 flex-col sm:flex-row">
              <Link
                to="/productos"
                className="flex-1 text-center px-6 py-3.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-semibold"
              >
                Continuar comprando
              </Link>
              <button
                onClick={() => navigate('/checkout')}
                className="flex-1 px-6 py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-extrabold text-lg shadow-lg"
              >
                Proceder al Pago
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
