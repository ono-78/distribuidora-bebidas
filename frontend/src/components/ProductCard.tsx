import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Minus, Plus } from 'lucide-react';
import { Product } from '../types';
import { ProductImage } from './ProductImage';

export function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (product: Product, quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAgregar = () => {
    if (quantity <= 0) return;
    onAdd(product, quantity);
    setQuantity(0);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <div className="flex flex-col items-center gap-3 bg-white rounded-2xl p-5 shadow-md border border-slate-200 hover:shadow-xl transition-shadow">
      <Link
        to={`/producto/${product.slug}`}
        className="relative w-[190px] h-[190px] rounded-[15px] bg-gradient-to-b from-gray-700 to-gray-900 flex items-center justify-center group"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="relative z-10 max-w-[165px] max-h-[175px] object-contain group-hover:scale-105 transition-transform"
          style={{
            filter: 'drop-shadow(0px 12px 6px rgba(0, 0, 0, 0.35))',
          }}
        />
        <span className="absolute top-2 right-2 z-20 bg-black/60 text-white text-[11px] px-2 py-0.5 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Eye className="w-3 h-3" /> Ver
        </span>
      </Link>

      <div className="text-center">
        <Link
          to={`/producto/${product.slug}`}
          className="text-slate-900 font-bold text-lg hover:text-orange-600 transition-colors"
        >
          {product.name}
        </Link>
        <p className="text-xs text-slate-500">Stock disponible: {product.stock}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(0, q - 1))}
          className="w-[32px] h-[32px] rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-800"
          aria-label={`Reducir cantidad de ${product.name}`}
        >
          <Minus className="w-4 h-4" strokeWidth={3} />
        </button>

        <div className="w-[100px] h-[32px] rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center">
          <span className="text-slate-900 font-semibold">{quantity}</span>
        </div>

        <button
          type="button"
          onClick={() =>
            setQuantity((q) => Math.min(product.stock || 99, q + 1))
          }
          className="w-[32px] h-[32px] rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-800"
          aria-label={`Aumentar cantidad de ${product.name}`}
        >
          <Plus className="w-4 h-4" strokeWidth={3} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 w-full">
        <div className="text-center">
          <p className="text-sm text-slate-600">
            Precio: <span className="font-semibold">Bs. {product.price}</span>
          </p>
          {quantity > 0 && (
            <p className="text-base font-bold text-slate-900">
              Total: Bs. {(product.price * quantity).toFixed(2)}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleAgregar}
          disabled={quantity === 0 || product.stock === 0}
          className="w-full max-w-[160px] px-4 py-2 rounded-[15px] bg-orange-500 hover:bg-orange-600 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-bold transition-colors"
        >
          {product.stock === 0
            ? 'Sin stock'
            : addedFeedback
              ? '¡Agregado!'
              : 'Agregar'}
        </button>
      </div>
    </div>
  );
}
