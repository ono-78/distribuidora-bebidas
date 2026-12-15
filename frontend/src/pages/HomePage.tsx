import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Facebook,
  LogIn,
  Package,
  Send,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-950 via-purple-950 to-slate-950 relative overflow-hidden flex flex-col justify-center">
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 text-xs font-bold uppercase tracking-wider">
              Distribuidora Mayorista y Minorista • Precios en Bs.
            </span>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight">
              {user ? (
                <>
                  ¡Bienvenido,{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                    {user.nombre.split(' ')[0]}
                  </span>
                  !
                </>
              ) : (
                <>
                  Tu{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
                    Distribuidora de Bebidas
                  </span>{' '}
                  Premium
                </>
              )}
            </h1>

            <p className="text-slate-300 text-lg sm:text-xl max-w-2xl leading-relaxed">
              Disfruta de las mejores bebidas energizantes, refrescantes y
              alcohólicas al mejor precio por paquete. Compra rápida con pago por
              QR o Transferencia Bancaria.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/productos"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-gradient-to-r from-green-400 to-blue-500 text-slate-950 font-extrabold text-lg shadow-lg hover:scale-[1.02] transition-transform"
              >
                <Package className="w-5 h-5" />
                Explorar Catálogo
                <ArrowRight className="w-5 h-5" />
              </Link>

              {!user ? (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-lg transition-colors"
                  >
                    <LogIn className="w-5 h-5" />
                    Iniciar Sesión
                  </Link>
                  <Link
                    to="/registro"
                    className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-400/40 text-orange-200 font-bold text-lg transition-colors"
                  >
                    <UserPlus className="w-5 h-5" />
                    Registrarme
                  </Link>
                </>
              ) : (
                (user.role === 'admin' || user.role === 'operador') && (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-lg transition-colors"
                  >
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    Panel de Control y PDF
                  </Link>
                )
              )}
            </div>

            <div className="pt-4">
              <p className="text-xs uppercase tracking-wider text-slate-400 mb-3">
                Síguenos en redes sociales
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                  Facebook
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-white/20 text-white rounded-lg font-semibold text-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  TikTok
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-6 shadow-2xl space-y-4">
              <div className="w-full h-56 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 via-purple-950/70 to-slate-900 flex items-center justify-around px-4 overflow-hidden">
                <ProductImage
                  src="https://api.builder.io/api/v1/image/assets/TEMP/b5e70d0f18ce4d90488833332be609322b63fb28?width=664"
                  alt="Monster Energy"
                  className="h-44 object-contain drop-shadow-2xl"
                />
                <ProductImage
                  src="https://api.builder.io/api/v1/image/assets/TEMP/35b7a81ff126c992040bd06ff636a8acb7e71406?width=652"
                  alt="Bebidas Refrescantes"
                  className="h-44 object-contain drop-shadow-2xl"
                />
                <ProductImage
                  src="https://api.builder.io/api/v1/image/assets/TEMP/c1be53eef2984342ff5aee94cdc74916963674cd?width=922"
                  alt="Bebidas Alcohólicas"
                  className="h-44 object-contain drop-shadow-2xl"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <Link
                  to="/productos/categoria/energizantes"
                  className="p-3 rounded-xl bg-green-600/25 border border-green-400/30 hover:bg-green-600/40 transition-colors"
                >
                  <p className="text-green-300 font-extrabold text-sm">
                    Energizantes
                  </p>
                  <p className="text-xs text-slate-300">Monster, Red Bull...</p>
                </Link>
                <Link
                  to="/productos/categoria/refrescantes"
                  className="p-3 rounded-xl bg-orange-600/25 border border-orange-400/30 hover:bg-orange-600/40 transition-colors"
                >
                  <p className="text-orange-300 font-extrabold text-sm">
                    Refrescantes
                  </p>
                  <p className="text-xs text-slate-300">Coca Cola, Pepsi...</p>
                </Link>
                <Link
                  to="/productos/categoria/alcoholicas"
                  className="p-3 rounded-xl bg-purple-600/25 border border-purple-400/30 hover:bg-purple-600/40 transition-colors"
                >
                  <p className="text-purple-300 font-extrabold text-sm">
                    Alcohólicas
                  </p>
                  <p className="text-xs text-slate-300">Paceña, Casa Real...</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
