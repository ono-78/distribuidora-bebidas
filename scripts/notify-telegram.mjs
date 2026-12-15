#!/usr/bin/env node
/**
 * Script para enviar las URLs del repositorio GitHub y el despliegue público
 * al Inbox de Telegram (Requisitos 16 y 17).
 *
 * Uso:
 *   node scripts/notify-telegram.mjs --github https://github.com/user/repo --deploy https://app.vercel.app
 *   (o leyendo variables desde backend/.env o variables de entorno)
 */
import fs from 'node:fs';
import path from 'node:path';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    out[key] = val;
  }
  return out;
}

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : '';
}

const envFromBackend = loadEnvFile(
  path.resolve(process.cwd(), 'backend', '.env'),
);

const token =
  getArg('--token') ||
  process.env.TELEGRAM_BOT_TOKEN ||
  envFromBackend.TELEGRAM_BOT_TOKEN ||
  '';
const chatId =
  getArg('--chat') ||
  process.env.TELEGRAM_CHAT_ID ||
  envFromBackend.TELEGRAM_CHAT_ID ||
  '';
const githubUrl =
  getArg('--github') ||
  process.env.GITHUB_REPO_URL ||
  envFromBackend.GITHUB_REPO_URL ||
  'https://github.com/tu-usuario/distribuidora-bebidas';
const deployUrl =
  getArg('--deploy') ||
  process.env.DEPLOY_PUBLIC_URL ||
  envFromBackend.DEPLOY_PUBLIC_URL ||
  'https://distribuidora-bebidas.vercel.app';
const editMessageId = getArg('--edit-message-id');

const message = [
  '🍹 *Distribuidora de Bebidas — Entrega de Proyecto*',
  '',
  `📦 *GitHub:* ${githubUrl}`,
  `🌐 *Despliegue Público:* ${deployUrl}`,
  `🕒 *Fecha:* ${new Date().toLocaleString('es-BO')}`,
].join('\n');

if (!token || !chatId) {
  console.error(
    '❌ Faltan TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID (en backend/.env, variables de entorno o --token/--chat).',
  );
  console.log('\nVista previa del mensaje:\n' + message);
  process.exit(1);
}

const isEdit = Boolean(editMessageId);
const endpoint = isEdit
  ? `https://api.telegram.org/bot${token}/editMessageText`
  : `https://api.telegram.org/bot${token}/sendMessage`;

const payload = {
  chat_id: chatId,
  text: message,
  parse_mode: 'Markdown',
  ...(isEdit ? { message_id: Number(editMessageId) } : {}),
};

const res = await fetch(endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});

const json = await res.json();
if (!res.ok || !json.ok) {
  console.error('❌ Error enviando a Telegram:', json);
  process.exit(1);
}

console.log(
  isEdit
    ? `✅ Mensaje #${editMessageId} actualizado en Telegram.`
    : `✅ Enviado correctamente al Inbox de Telegram. ID: ${json.result.message_id} (puedes editarlo luego con --edit-message-id ${json.result.message_id})`,
);
