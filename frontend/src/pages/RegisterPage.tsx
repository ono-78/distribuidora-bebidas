import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User, UserPlus } from 'lucide-react';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { api } from '../services/api';
import { evaluatePasswordClient } from '../utils/passwordStrength';

export function RegisterPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    password: '',
    confirmPassword: '',
    role: 'cliente' as 'cliente' | 'operador',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const next: Record<string, string> = {};
    if (formData.nombre.trim().length < 3) {
      next.nombre = 'El nombre debe tener al menos 3 caracteres.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      next.email = 'Ingresa un correo electrónico válido.';
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.telefono.trim())) {
      next.telefono = 'Teléfono inválido (ej. +591 70012345).';
    }
    const strength = evaluatePasswordClient(formData.password);
    if (strength.level === 'debil') {
      next.password =
        'La contraseña es Débil. Mejora su nivel a Intermedio o Fuerte.';
    }
    if (formData.password !== formData.confirmPassword) {
      next.confirmPassword = 'Las contraseñas no coinciden.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.post<{ message: string }>('/auth/register', {
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        telefono: formData.telefono.trim(),
        password: formData.password,
        role: formData.role,
      });
      setSuccessMsg(res.data.message);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: any) {
      setApiError(
        err?.response?.data?.message || 'Error al registrar usuario.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-900 via-purple-950 to-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-white/10 backdrop-blur-md rounded-2xl p-7 sm:p-9 shadow-2xl border border-white/20 space-y-5">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-white">Crear Cuenta</h1>
          <p className="text-slate-300 text-sm mt-1">
            Registro seguro con evaluación de contraseña y encriptación bcrypt
          </p>
        </div>

        {apiError && (
          <div className="p-3.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 text-sm">
            {apiError}
          </div>
        )}
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm">
            {successMsg} Redirigiendo al login...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1">
              <User className="w-4 h-4" /> Nombre Completo
            </label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) =>
                setFormData((p) => ({ ...p, nombre: e.target.value }))
              }
              placeholder="Ej. María Rojas"
              className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
            />
            {errors.nombre && (
              <p className="text-red-300 text-xs mt-1">{errors.nombre}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1">
                <Mail className="w-4 h-4" /> Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="correo@ejemplo.com"
                className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
              />
              {errors.email && (
                <p className="text-red-300 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1">
                <Phone className="w-4 h-4" /> Teléfono
              </label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, telefono: e.target.value }))
                }
                placeholder="+591 70000000"
                className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
              />
              {errors.telefono && (
                <p className="text-red-300 text-xs mt-1">{errors.telefono}</p>
              )}
            </div>
          </div>

          <div>
            <label className="text-white font-semibold text-sm block mb-1">
              Tipo de Cuenta
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  role: e.target.value as 'cliente' | 'operador',
                }))
              }
              className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-white/25 text-white focus:outline-none focus:border-orange-400"
            >
              <option value="cliente">Cliente (Compras en catálogo)</option>
              <option value="operador">
                Operador (Gestión de pedidos y reportes)
              </option>
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1">
              <Lock className="w-4 h-4" /> Contraseña
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData((p) => ({ ...p, password: e.target.value }))
              }
              placeholder="Mínimo nivel Intermedio o Fuerte"
              className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
            />
            <PasswordStrengthMeter password={formData.password} />
            {errors.password && (
              <p className="text-red-300 text-xs mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1">
              <Lock className="w-4 h-4" /> Confirmar Contraseña
            </label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              placeholder="Repite la contraseña"
              className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
            />
            {errors.confirmPassword && (
              <p className="text-red-300 text-xs mt-1">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-green-400 to-blue-500 text-slate-950 font-extrabold text-base hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <UserPlus className="w-5 h-5" />
            {submitting ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-300">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-orange-300 font-bold underline">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
