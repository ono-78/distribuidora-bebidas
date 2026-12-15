export type UserRole = 'admin' | 'operador' | 'cliente';
export type ProductCategory = 'energizantes' | 'refrescantes' | 'alcoholicas';
export type PasswordStrengthLevel = 'debil' | 'intermedio' | 'fuerte';

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  role: UserRole;
  passwordStrength?: PasswordStrengthLevel;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  image: string;
  category: ProductCategory;
  activo: boolean;
  deletedAt?: string | null;
}

export interface CartItem {
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: ProductCategory;
  quantity: number;
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'qr' | 'bank';
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export interface AccessLogItem {
  id: number;
  userId: number | null;
  usuario: string;
  email: string;
  rol: string;
  ip: string;
  evento: 'ingreso' | 'salida';
  detalle: string;
  browser: string;
  userAgent: string | null;
  fecha: string;
  hora: string;
  fechaHora: string;
}

export interface DashboardStats {
  summary: {
    activeProducts: number;
    deletedProducts: number;
    totalOrders: number;
    totalSales: number;
    totalUsers: number;
    totalIngresos: number;
    totalSalidas: number;
  };
  productsByCategory: Array<{
    category: string;
    label: string;
    count: number;
    avgPrice: number;
    totalStock: number;
  }>;
  salesByCategory: Array<{
    category: string;
    label: string;
    unitsSold: number;
    revenue: number;
  }>;
  salesByPaymentMethod: Array<{
    method: string;
    label: string;
    count: number;
    revenue: number;
  }>;
  accessByDay: Array<{
    date: string;
    ingresos: number;
    salidas: number;
  }>;
}
