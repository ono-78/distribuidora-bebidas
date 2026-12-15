export type PasswordStrengthLevel = 'debil' | 'intermedio' | 'fuerte';

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  score: number;
  checks: {
    minLength: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
  feedback: string[];
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const value = password || '';
  const checks = {
    minLength: value.length >= 8,
    hasLower: /[a-z]/.test(value),
    hasUpper: /[A-Z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSymbol: /[^A-Za-z0-9]/.test(value),
  };

  const score = Object.values(checks).filter(Boolean).length;

  let level: PasswordStrengthLevel;
  if (!checks.minLength || score <= 2) {
    level = 'debil';
  } else if (
    score >= 4 &&
    checks.hasLower &&
    checks.hasUpper &&
    checks.hasNumber &&
    (checks.hasSymbol || value.length >= 10)
  ) {
    level = 'fuerte';
  } else {
    level = 'intermedio';
  }

  const feedback: string[] = [];
  if (!checks.minLength) feedback.push('Debe tener al menos 8 caracteres.');
  if (!checks.hasLower) feedback.push('Agrega al menos una letra minúscula.');
  if (!checks.hasUpper) feedback.push('Agrega al menos una letra mayúscula.');
  if (!checks.hasNumber) feedback.push('Agrega al menos un número.');
  if (!checks.hasSymbol) feedback.push('Agrega un símbolo especial (!@#$%...).');

  return { level, score, checks, feedback };
}
