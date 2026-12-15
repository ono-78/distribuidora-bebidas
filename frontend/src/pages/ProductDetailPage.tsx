import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingCart } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Product } from '../types';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api
      .get<Product>(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-white text-slate-700 flex items-center justify-center font-semibold">
        Cargando detalle de bebida...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          Producto no encontrado
        </h1>
        <Link
          to="/productos"
          className="px-5 py-2.5 rounded-xl bg-orange-500 text-slate-950 font-bold"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100 flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-200">
        <div className="bg-gradient-to-b from-gray-800 to-gray-950 flex items-center justify-center p-8">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="w-60 h-60 object-contain drop-shadow-2xl"
          />
        </div>

        <div className="p-7 sm:p-9 flex flex-col justify-between space-y-5">
          <div>
            <Link
              to={`/productos/categoria/${product.category}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline mb-3"
            >
              <ArrowLeft className="w-4 h-4" /> Volver a {product.category}
            </Link>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {product.name}
            </h1>
            <p className="text-xs uppercase tracking-wider text-slate-500 mt-1">
              Código: {product.slug} • Categoría: {product.category}
            </p>
            <p className="text-slate-600 mt-4 leading-relaxed">
              {product.description ||
                'Bebida de distribución oficial disponible por paquete.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-baseline justify-between border-t border-slate-200 pt-4">
              <span className="text-3xl font-extrabold text-slate-900">
                Bs. {product.price}
              </span>
              <span className="text-sm font-semibold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                Stock: {product.stock} u.
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 rounded-xl bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-900"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center font-bold text-lg text-slate-900">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 99, q + 1))
                }
                className="w-10 h-10 rounded-xl bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-900"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                addItem(product, quantity);
                navigate('/carrito');
              }}
              disabled={product.stock === 0}
              className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-slate-950 font-extrabold text-lg flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              Agregar al Carrito (Bs. {(product.price * quantity).toFixed(2)})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
