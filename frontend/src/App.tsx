import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AssistantWidget } from './components/AssistantWidget';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AccessLogsPage } from './pages/AccessLogsPage';
import { AdminProductsPage } from './pages/AdminProductsPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CategoryPage } from './pages/CategoryPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DashboardPage } from './pages/DashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { LoginPage } from './pages/LoginPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { RegisterPage } from './pages/RegisterPage';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-slate-950">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/registro" element={<RegisterPage />} />
                <Route
                  path="/recuperar-password"
                  element={<ForgotPasswordPage />}
                />
                <Route path="/productos" element={<CatalogPage />} />
                <Route
                  path="/productos/categoria/:category"
                  element={<CategoryPage />}
                />
                <Route path="/producto/:id" element={<ProductDetailPage />} />
                <Route path="/carrito" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route
                  path="/mis-pedidos"
                  element={
                    <ProtectedRoute>
                      <MyOrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/productos"
                  element={
                    <ProtectedRoute roles={['admin', 'operador']}>
                      <AdminProductsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute roles={['admin', 'operador']}>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/accesos"
                  element={
                    <ProtectedRoute>
                      <AccessLogsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/integraciones"
                  element={
                    <ProtectedRoute roles={['admin', 'operador']}>
                      <IntegrationsPage />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <AssistantWidget />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
