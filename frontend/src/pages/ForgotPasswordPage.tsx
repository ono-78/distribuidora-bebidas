import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { api } from '../services/api';
import { evaluatePasswordClient } from '../utils/passwordStrength';

export function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCode, setDevCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const requestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{ message: string; devResetCode?: string }>(
        '/auth/forgot-password',
        { email: email.trim() },
      );
      setMessage(res.data.message);
      if (res.data.devResetCode) {
        setDevCode(res.data.devResetCode);
        setCode(res.data.devResetCode);
      }
      setStep(2);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Error al solicitar recuperación.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const strength = evaluatePasswordClient(newPassword);
    if (strength.level === 'debil') {
      setError('La nueva contraseña debe ser Intermedio o Fuerte.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{ message: string }>('/auth/reset-password', {
        email: email.trim(),
        code: code.trim(),
        newPassword,
      });
      setMessage(res.data.message);
      setTimeout(() => navigate('/login'), 1600);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'No se pudo restablecer la contraseña.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-900 via-purple-950 to-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Recuperar Contraseña
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            {step === 1
              ? 'Solicita un código temporal de recuperación'
              : 'Ingresa el código recibido y tu nueva contraseña'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 text-sm">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm">
            {message}
          </div>
        )}
        {devCode && (
          <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs">
            Modo local XAMPP — Código generado:{' '}
            <span className="font-mono font-bold text-white text-sm">
              {devCode}
            </span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={requestCode} className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1.5">
                <Mail className="w-4 h-4" /> Correo registrado
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cliente@bebidas.bo"
                className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-slate-950 font-extrabold"
            >
              {loading ? 'Generando...' : 'Generar Código de Recuperación'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1.5">
                <KeyRound className="w-4 h-4" /> Código de 6 dígitos
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white font-mono tracking-widest"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1.5">
                <Lock className="w-4 h-4" /> Nueva Contraseña
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nueva clave segura"
                className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white"
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-green-400 to-blue-500 text-slate-950 font-extrabold"
            >
              {loading ? 'Actualizando...' : 'Restablecer Contraseña'}
            </button>
          </form>
        )}

        <div className="text-center text-sm">
          <Link to="/login" className="text-slate-300 hover:text-white underline">
            Volver a Iniciar Sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
