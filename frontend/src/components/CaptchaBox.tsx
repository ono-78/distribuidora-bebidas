import { useEffect, useState } from 'react';
import { RefreshCw, Shield } from 'lucide-react';
import { api } from '../services/api';

export function CaptchaBox({
  value,
  onChange,
  onCaptchaLoaded,
  refreshTrigger,
}: {
  value: string;
  onChange: (val: string) => void;
  onCaptchaLoaded: (captchaId: string) => void;
  refreshTrigger: number;
}) {
  const [svg, setSvg] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCaptcha = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ captchaId: string; svg: string }>(
        '/auth/captcha',
      );
      setSvg(res.data.svg);
      onCaptchaLoaded(res.data.captchaId);
    } catch {
      setSvg('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCaptcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-white font-semibold text-sm">
        <Shield className="w-4 h-4 text-emerald-400" />
        Verificación CAPTCHA
      </label>

      <div className="flex items-center gap-3">
        <div
          className="rounded-lg overflow-hidden border border-white/20 bg-slate-100 min-w-[200px] h-[70px] flex items-center justify-center"
          dangerouslySetInnerHTML={{
            __html:
              svg ||
              '<span style="color:#334155;font-size:12px;">Cargando CAPTCHA...</span>',
          }}
        />
        <button
          type="button"
          onClick={loadCaptcha}
          disabled={loading}
          className="p-3 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors"
          title="Generar otro CAPTCHA"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        placeholder="Escribe los 5 caracteres del CAPTCHA"
        maxLength={6}
        className="w-full px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white placeholder-slate-400 uppercase tracking-widest focus:outline-none focus:border-orange-400"
      />
    </div>
  );
}
