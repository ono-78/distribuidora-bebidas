import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Product } from '../types';

const CATEGORY_META: Record<
  string,
  { title: string; textClass: string; btnClass: string }
> = {
  energizantes: {
    title: 'ENERGIZANTES',
    textClass: 'text-green-500',
    btnClass: 'bg-green-500 hover:bg-green-600',
  },
  refrescantes: {
    title: 'REFRESCANTES',
    textClass: 'text-orange-500',
    btnClass: 'bg-orange-500 hover:bg-orange-600',
  },
  alcoholicas: {
    title: 'ALCOHÓLICAS',
    textClass: 'text-purple-600',
    btnClass: 'bg-purple-600 hover:bg-purple-700',
  },
};

export function CategoryPage() {
  const { category = 'energizantes' } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  const meta = CATEGORY_META[category] || {
    title: category.toUpperCase(),
    textClass: 'text-slate-800',
    btnClass: 'bg-slate-800',
  };

  useEffect(() => {
    setLoading(true);
    api
      .get<Product[]>('/products', {
        params: { category, status: 'active' },
      })
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="relative flex items-center justify-center mb-10">
          <Link
            to="/productos"
            className={`absolute left-0 flex items-center justify-center w-12 h-12 rounded-full text-white shadow-md transition-colors ${meta.btnClass}`}
            aria-label="Volver a categorías"
          >
            <ArrowLeft className="w-6 h-6" strokeWidth={3} />
          </Link>

          <h1
            className={`stroke-title font-extrabold text-4xl sm:text-6xl md:text-7xl ${meta.textClass} text-center px-14`}
          >
            {meta.title}
          </h1>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-600 font-semibold">
            Cargando bebidas desde MySQL...
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow">
            <p className="text-xl font-bold text-slate-700">
              No hay productos disponibles en esta categoría.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addItem} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
