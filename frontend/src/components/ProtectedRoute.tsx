import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: UserRole[];
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-300">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 rounded-2xl bg-slate-900 border border-red-500/30 text-center">
        <h2 className="text-2xl font-bold text-red-400 mb-2">
          Acceso Restringido
        </h2>
        <p className="text-slate-300">
          Tu rol actual ({user.role}) no tiene permisos para acceder a esta
          sección.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
