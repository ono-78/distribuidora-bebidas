import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  LogIn,
  LogOut,
  Menu,
  Package,
  Send,
  ShieldCheck,
  ShoppingCart,
  UserPlus,
  Wine,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const isStaff = user?.role === 'admin' || user?.role === 'operador';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = (path: string) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path ||
      (path !== '/' && location.pathname.startsWith(path))
        ? 'bg-orange-500 text-slate-950 font-bold'
        : 'text-slate-200 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 text-white font-extrabold text-lg tracking-tight"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-slate-950 flex items-center justify-center shadow">
              <Wine className="w-5 h-5" />
            </span>
            <span className="hidden sm:inline">Distribuidora Bebidas</span>
            <span className="sm:hidden">Bebidas BO</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <Link to="/" className={navLinkClass('/')}>
              Inicio
            </Link>
            <Link to="/productos" className={navLinkClass('/productos')}>
              Productos
            </Link>
            {user && (
              <Link to="/mis-pedidos" className={navLinkClass('/mis-pedidos')}>
                Mis Pedidos
              </Link>
            )}
            {isStaff && (
              <>
                <Link
                  to="/admin/productos"
                  className={navLinkClass('/admin/productos')}
                >
                  <Package className="w-4 h-4" />
                  Inventario
                </Link>
                <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                  <BarChart3 className="w-4 h-4" />
                  Reportes
                </Link>
                <Link
                  to="/admin/accesos"
                  className={navLinkClass('/admin/accesos')}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Accesos
                </Link>
                <Link
                  to="/admin/integraciones"
                  className={navLinkClass('/admin/integraciones')}
                >
                  <Send className="w-4 h-4" />
                  Telegram & API
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/carrito"
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Carrito de compras"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden sm:inline text-sm font-semibold">
                Carrito
              </span>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 bg-orange-500 text-slate-950 rounded-full text-xs font-extrabold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-white/15">
                <div className="text-right leading-tight">
                  <p className="text-xs font-semibold text-white truncate max-w-[140px]">
                    {user.nombre}
                  </p>
                  <span className="inline-block text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-600/80 text-white font-bold">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 text-sm font-semibold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Salir
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold"
                >
                  <LogIn className="w-4 h-4" />
                  Ingresar
                </Link>
                <Link
                  to="/registro"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-green-400 to-blue-500 text-slate-950 text-sm font-bold"
                >
                  <UserPlus className="w-4 h-4" />
                  Registro
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
              aria-label="Abrir menú"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-slate-900 px-4 py-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass('/')}
          >
            Inicio
          </Link>
          <Link
            to="/productos"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass('/productos')}
          >
            Productos
          </Link>
          {user && (
            <Link
              to="/mis-pedidos"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/mis-pedidos')}
            >
              <ClipboardList className="w-4 h-4" />
              Mis Pedidos
            </Link>
          )}
          {isStaff && (
            <>
              <Link
                to="/admin/productos"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/admin/productos')}
              >
                <Package className="w-4 h-4" />
                Inventario CRUD
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/dashboard')}
              >
                <BarChart3 className="w-4 h-4" />
                Reportes & Gráficos
              </Link>
              <Link
                to="/admin/accesos"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/admin/accesos')}
              >
                <ShieldCheck className="w-4 h-4" />
                Logs de Acceso
              </Link>
              <Link
                to="/admin/integraciones"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/admin/integraciones')}
              >
                <Send className="w-4 h-4" />
                Telegram & Swagger
              </Link>
            </>
          )}

          <div className="pt-3 border-t border-white/10">
            {user ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {user.nombre}
                  </p>
                  <p className="text-xs text-slate-400">Rol: {user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/20 text-red-200 text-sm font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Salir
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-white/10 text-white text-sm font-semibold"
                >
                  <LogIn className="w-4 h-4" />
                  Ingresar
                </Link>
                <Link
                  to="/registro"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-gradient-to-r from-green-400 to-blue-500 text-slate-950 text-sm font-bold"
                >
                  <UserPlus className="w-4 h-4" />
                  Registro
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
