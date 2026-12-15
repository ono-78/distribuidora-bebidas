import { Injectable } from '@nestjs/common';
import { randomBytes, randomInt } from 'crypto';

interface CaptchaEntry {
  text: string;
  expiresAt: number;
}

@Injectable()
export class CaptchaService {
  private readonly store = new Map<string, CaptchaEntry>();
  private readonly alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  private readonly ttlMs = 5 * 60 * 1000;

  generate(): { captchaId: string; svg: string; expiresInSeconds: number } {
    this.cleanupExpired();

    let text = '';
    for (let i = 0; i < 5; i++) {
      text += this.alphabet[randomInt(0, this.alphabet.length)];
    }

    const captchaId = randomBytes(16).toString('hex');
    this.store.set(captchaId, {
      text,
      expiresAt: Date.now() + this.ttlMs,
    });

    const svg = this.buildSvg(text);
    return {
      captchaId,
      svg,
      expiresInSeconds: this.ttlMs / 1000,
    };
  }

  verify(captchaId: string, captchaText: string): boolean {
    this.cleanupExpired();
    if (!captchaId || !captchaText) return false;

    const entry = this.store.get(captchaId);
    if (!entry) return false;

    // Consumo de un solo uso para evitar replay attacks
    this.store.delete(captchaId);

    if (Date.now() > entry.expiresAt) return false;
    return entry.text.toUpperCase() === captchaText.trim().toUpperCase();
  }

  private cleanupExpired() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
      }
    }
  }

  private buildSvg(text: string): string {
    const width = 220;
    const height = 74;
    const palette = ['#1e3a8a', '#7c2d12', '#581c87', '#0f766e', '#991b1b'];

    const lines = Array.from({ length: 6 }, () => {
      const x1 = randomInt(0, width);
      const y1 = randomInt(0, height);
      const x2 = randomInt(0, width);
      const y2 = randomInt(0, height);
      const color = palette[randomInt(0, palette.length)];
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.6" opacity="0.38" />`;
    }).join('');

    const dots = Array.from({ length: 24 }, () => {
      const cx = randomInt(5, width - 5);
      const cy = randomInt(5, height - 5);
      const r = (randomInt(10, 25) / 10).toFixed(1);
      const color = palette[randomInt(0, palette.length)];
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0.35" />`;
    }).join('');

    const chars = text
      .split('')
      .map((ch, idx) => {
        const x = 24 + idx * 38 + randomInt(-3, 4);
        const y = 48 + randomInt(-6, 6);
        const rot = randomInt(-18, 19);
        const color = palette[randomInt(0, palette.length)];
        return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="monospace" font-size="32" font-weight="bold" fill="${color}">${ch}</text>`;
      })
      .join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="100%" height="100%" rx="10" fill="#f1f5f9"/>
      ${lines}
      ${dots}
      ${chars}
    </svg>`;
  }
}
