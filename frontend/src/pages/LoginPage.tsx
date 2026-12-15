import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Lock, LogIn, Mail } from 'lucide-react';
import { CaptchaBox } from '../components/CaptchaBox';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AuthUser } from '../types';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [lockSeconds, setLockSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const { setSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password || !captchaText.trim()) {
      setErrorMsg('Completa correo, contraseña y código CAPTCHA.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<{ accessToken: string; user: AuthUser }>(
        '/auth/login',
        {
          email: email.trim(),
          password,
          captchaId,
          captchaText: captchaText.trim(),
        },
      );
      setSession(res.data.accessToken, res.data.user);
      navigate('/productos');
    } catch (err: any) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      if (status === 423 && data?.remainingSeconds) {
        setLockSeconds(Number(data.remainingSeconds));
      }
      setErrorMsg(
        data?.message ||
          'No se pudo iniciar sesión. Verifica tus datos y el CAPTCHA.',
      );
      setCaptchaText('');
      setCaptchaRefresh((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-900 via-purple-950 to-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-2xl p-7 sm:p-9 shadow-2xl border border-white/20 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-white">Iniciar Sesión</h1>
          <p className="text-slate-300 text-sm mt-1">
            Acceso seguro con CAPTCHA y control de intentos
          </p>
        </div>

        {lockSeconds > 0 && (
          <div className="p-4 rounded-xl bg-red-500/20 border border-red-400/50 text-red-100 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold">Acceso bloqueado temporalmente</p>
              <p>
                Superaste los 3 intentos fallidos. Podrás reintentar en{' '}
                <span className="font-mono font-extrabold text-white">
                  {Math.floor(lockSeconds / 60)}:
                  {String(lockSeconds % 60).padStart(2, '0')}
                </span>
                .
              </p>
            </div>
          </div>
        )}

        {errorMsg && lockSeconds === 0 && (
          <div className="p-3.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1.5">
              <Mail className="w-4 h-4 text-blue-300" />
              Correo Electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu.email@bebidas.bo"
              className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-white font-semibold text-sm mb-1.5">
              <Lock className="w-4 h-4 text-amber-300" />
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
            />
          </div>

          <CaptchaBox
            value={captchaText}
            onChange={setCaptchaText}
            onCaptchaLoaded={setCaptchaId}
            refreshTrigger={captchaRefresh}
          />

          <button
            type="submit"
            disabled={submitting || lockSeconds > 0}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-green-400 to-blue-500 text-slate-950 font-extrabold text-base hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
          >
            <LogIn className="w-5 h-5" />
            {submitting ? 'Verificando...' : 'Ingresar al Sistema'}
          </button>
        </form>

        <div className="flex items-center justify-between text-sm text-slate-300 pt-2 border-t border-white/10">
          <Link
            to="/recuperar-password"
            className="hover:text-orange-300 underline"
          >
            ¿Olvidaste tu contraseña?
          </Link>
          <Link to="/registro" className="hover:text-green-300 font-semibold">
            Crear cuenta
          </Link>
        </div>

        <div className="rounded-xl bg-slate-950/60 border border-white/10 p-3 text-xs text-slate-300 space-y-1">
          <p className="font-bold text-amber-300">Cuentas de prueba (XAMPP):</p>
          <p>Admin: admin@bebidas.bo / Admin123!</p>
          <p>Operador: operador@bebidas.bo / Operador123!</p>
          <p>Cliente: cliente@bebidas.bo / Cliente123!</p>
        </div>
      </div>
    </div>
  );
}
