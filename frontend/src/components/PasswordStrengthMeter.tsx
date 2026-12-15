import { CheckCircle2, Circle } from 'lucide-react';
import { evaluatePasswordClient } from '../utils/passwordStrength';

export function PasswordStrengthMeter({ password }: { password: string }) {
  const result = evaluatePasswordClient(password);

  const config = {
    debil: {
      label: 'Débil',
      barClass: 'w-1/3 bg-red-500',
      badgeClass: 'bg-red-500/20 text-red-300 border-red-500/40',
    },
    intermedio: {
      label: 'Intermedio',
      barClass: 'w-2/3 bg-amber-400',
      badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-500/40',
    },
    fuerte: {
      label: 'Fuerte',
      barClass: 'w-full bg-emerald-400',
      badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40',
    },
  }[result.level];

  const rules = [
    { ok: result.checks.minLength, text: '8+ caracteres' },
    { ok: result.checks.hasUpper, text: 'Mayúscula' },
    { ok: result.checks.hasLower, text: 'Minúscula' },
    { ok: result.checks.hasNumber, text: 'Número' },
    { ok: result.checks.hasSymbol, text: 'Símbolo (!@#)' },
  ];

  return (
    <div className="mt-2 space-y-2 rounded-xl bg-black/25 p-3 border border-white/10">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-300 font-medium">
          Seguridad de contraseña:
        </span>
        <span
          className={`px-2 py-0.5 rounded-full border font-bold ${config.badgeClass}`}
        >
          {password ? config.label : 'Sin ingresar'}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            password ? config.barClass : 'w-0'
          }`}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
        {rules.map((r) => (
          <div
            key={r.text}
            className={`flex items-center gap-1 ${
              r.ok ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            {r.ok ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Circle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{r.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
