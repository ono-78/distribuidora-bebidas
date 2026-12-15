import { PasswordStrengthLevel } from '../types';

export interface PasswordStrengthClientResult {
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

export function evaluatePasswordClient(
  password: string,
): PasswordStrengthClientResult {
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
  if (!checks.minLength) feedback.push('Mínimo 8 caracteres');
  if (!checks.hasLower) feedback.push('Una letra minúscula');
  if (!checks.hasUpper) feedback.push('Una letra mayúscula');
  if (!checks.hasNumber) feedback.push('Un número');
  if (!checks.hasSymbol) feedback.push('Un símbolo (!@#$...)');

  return { level, score, checks, feedback };
}
