import { Request } from 'express';

export function extractClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  let raw = '';

  if (typeof xff === 'string' && xff.trim().length > 0) {
    raw = xff.split(',')[0].trim();
  } else if (Array.isArray(xff) && xff.length > 0) {
    raw = xff[0].trim();
  } else if (typeof req.headers['x-real-ip'] === 'string') {
    raw = req.headers['x-real-ip'].trim();
  } else {
    raw = req.ip || req.socket?.remoteAddress || '127.0.0.1';
  }

  if (raw === '::1') return '127.0.0.1';
  if (raw.startsWith('::ffff:')) return raw.replace('::ffff:', '');
  return raw || '127.0.0.1';
}

export function parseBrowser(userAgentRaw?: string): string {
  const ua = (userAgentRaw || '').trim();
  if (!ua) return 'Desconocido';

  let browser = 'Navegador Web';
  if (/Edg\/([\d.]+)/i.test(ua)) {
    const m = ua.match(/Edg\/([\d]+)/i);
    browser = `Microsoft Edge ${m?.[1] || ''}`.trim();
  } else if (/OPR\/([\d.]+)/i.test(ua) || /Opera/i.test(ua)) {
    const m = ua.match(/OPR\/([\d]+)/i);
    browser = `Opera ${m?.[1] || ''}`.trim();
  } else if (/Brave/i.test(ua)) {
    browser = 'Brave';
  } else if (/Firefox\/([\d.]+)/i.test(ua)) {
    const m = ua.match(/Firefox\/([\d]+)/i);
    browser = `Mozilla Firefox ${m?.[1] || ''}`.trim();
  } else if (/Chrome\/([\d.]+)/i.test(ua) && !/Chromium/i.test(ua)) {
    const m = ua.match(/Chrome\/([\d]+)/i);
    browser = `Google Chrome ${m?.[1] || ''}`.trim();
  } else if (/Safari\/([\d.]+)/i.test(ua) && !/Chrome/i.test(ua)) {
    const m = ua.match(/Version\/([\d]+)/i);
    browser = `Safari ${m?.[1] || ''}`.trim();
  } else if (/PostmanRuntime/i.test(ua)) {
    browser = 'Postman';
  } else if (/curl/i.test(ua)) {
    browser = 'cURL';
  } else if (/node|undici|axios/i.test(ua)) {
    browser = 'Cliente API / Node';
  }

  let os = '';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iOS/i.test(ua)) os = 'iOS';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return os ? `${browser} (${os})` : browser;
}
