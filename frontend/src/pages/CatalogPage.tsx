import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Product } from '../types';

export function CatalogPage() {
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const q = search.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get<Product[]>('/products', {
          params: { search: q, status: 'active' },
        });
        setSearchResults(res.data);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white relative overflow-hidden">
      <div className="absolute inset-0 w-full h-full pointer-events-none opacity-25">
        <img
          src="https://api.builder.io/api/v1/image/assets/TEMP/2f794a52d87b620c88dc783caa1f07de36e2b200?width=2368"
          alt="Background"
          className="absolute left-0 top-0 w-full h-full object-cover"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="stroke-title font-extrabold text-5xl sm:text-7xl md:text-8xl text-red-800 text-center leading-none mb-8">
          PRODUCTOS
        </h1>

        <div className="max-w-xl mx-auto mb-10">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar bebida por nombre o descripción (ej. Monster, Paceña, Coca...)"
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border-2 border-slate-300 text-slate-900 placeholder-slate-400 shadow-md focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        {search.trim() ? (
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-6">
              {searching
                ? 'Buscando bebidas...'
                : `Resultados para "${search}" (${searchResults.length})`}
            </h2>
            {searchResults.length === 0 && !searching ? (
              <div className="bg-slate-100 rounded-2xl p-10 text-center text-slate-600">
                No se encontraron bebidas que coincidan con tu búsqueda.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {searchResults.map((p) => (
                  <ProductCard key={p.id} product={p} onAdd={addItem} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 mt-8">
            <Link
              to="/productos/categoria/energizantes"
              className="group flex flex-col items-center"
            >
              <h2 className="font-extrabold text-3xl sm:text-4xl text-green-600 mb-5 text-center">
                ENERGIZANTES
              </h2>
              <div className="relative w-full aspect-square max-w-[360px] rounded-[18px] bg-gradient-to-b from-green-800 to-green-600 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform overflow-visible">
                <ProductImage
                  src="https://api.builder.io/api/v1/image/assets/TEMP/a3d5b09995d5c81cc4be277fa910b3b545ab083d?width=1200"
                  alt="Energizantes"
                  className="w-[95%] max-h-[95%] object-contain drop-shadow-2xl"
                />
              </div>
            </Link>

            <Link
              to="/productos/categoria/refrescantes"
              className="group flex flex-col items-center"
            >
              <h2 className="font-extrabold text-3xl sm:text-4xl text-orange-500 mb-5 text-center">
                REFRESCANTES
              </h2>
              <div className="relative w-full aspect-square max-w-[360px] rounded-[18px] bg-gradient-to-b from-orange-700 to-orange-500 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform overflow-visible">
                <ProductImage
                  src="https://api.builder.io/api/v1/image/assets/TEMP/35b7a81ff126c992040bd06ff636a8acb7e71406?width=652"
                  alt="Refrescantes"
                  className="w-[82%] max-h-[85%] object-contain drop-shadow-2xl"
                />
              </div>
            </Link>

            <Link
              to="/productos/categoria/alcoholicas"
              className="group flex flex-col items-center"
            >
              <h2 className="font-extrabold text-3xl sm:text-4xl text-purple-600 mb-5 text-center">
                ALCOHÓLICAS
              </h2>
              <div className="relative w-full aspect-square max-w-[360px] rounded-[18px] bg-gradient-to-b from-purple-900 to-purple-700 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform overflow-visible">
                <ProductImage
                  src="https://api.builder.io/api/v1/image/assets/TEMP/c1be53eef2984342ff5aee94cdc74916963674cd?width=922"
                  alt="Alcohólicas"
                  className="w-[90%] max-h-[92%] object-contain drop-shadow-2xl"
                />
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
