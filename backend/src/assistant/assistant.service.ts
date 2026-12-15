import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class AssistantService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    private readonly configService: ConfigService,
  ) {}

  async chat(message: string) {
    const activeProducts = await this.productsRepo.find({
      where: { activo: true },
      order: { price: 'ASC' },
    });

    const normalized = activeProducts.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: Number(p.price),
      stock: p.stock,
      image: p.image,
      category: p.category,
      description: p.description,
    }));

    const geminiKey = (
      this.configService.get<string>('GEMINI_API_KEY') || ''
    ).trim();

    if (geminiKey) {
      const llmReply = await this.tryGemini(geminiKey, message, normalized);
      if (llmReply) {
        const matched = this.pickSuggestedProducts(message, normalized);
        return {
          mode: 'gemini',
          reply: llmReply,
          suggestedProducts: matched,
        };
      }
    }

    return {
      mode: 'smart-catalog-agent',
      ...this.runLocalAssistant(message, normalized),
    };
  }

  private async tryGemini(
    apiKey: string,
    userMessage: string,
    products: Array<{
      id: number;
      name: string;
      price: number;
      stock: number;
      category: string;
    }>,
  ): Promise<string | null> {
    try {
      const catalogSummary = products
        .map(
          (p) =>
            `- ${p.name} (${p.category}): Bs. ${p.price}, stock: ${p.stock}`,
        )
        .join('\n');

      const prompt = `Eres el asistente inteligente oficial de "Distribuidora de Bebidas" en Bolivia (precios en Bs., pagos por QR y Transferencia Bancaria). Responde en español, de forma breve, cordial y útil usando únicamente el catálogo real:\n${catalogSummary}\n\nConsulta del cliente: ${userMessage}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        },
      );
      if (!res.ok) return null;
      const json: any = await res.json();
      return (
        json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null
      );
    } catch {
      return null;
    }
  }

  private runLocalAssistant(
    rawMessage: string,
    products: Array<{
      id: number;
      slug: string;
      name: string;
      price: number;
      stock: number;
      image: string;
      category: string;
      description: string | null;
    }>,
  ) {
    const q = rawMessage.toLowerCase();

    if (
      /\b(pago|pagar|qr|transferencia|banco|envio|envío|delivery)\b/.test(q)
    ) {
      return {
        reply:
          'Aceptamos **Pago por QR** (confirmación inmediata) y **Transferencia Bancaria** (Banco Bolivia cuenta `1234567890`). El envío es **gratis** en tus pedidos desde el catálogo.',
        suggestedProducts: products.slice(0, 3),
      };
    }

    const budgetMatch = q.match(/(\d+)\s*(bs|bolivianos|pesos)?/);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

    let filtered = [...products];
    let contextNote = '';

    if (/energiz|deport|gym|estudi|noche|cansad|fuerza/.test(q)) {
      filtered = filtered.filter((p) => p.category === 'energizantes');
      contextNote = 'de nuestra línea de **Energizantes**';
    } else if (/refresc|gaseos|jugo|calor|sed|almuerzo|famili|sin alcohol/.test(q)) {
      filtered = filtered.filter((p) => p.category === 'refrescantes');
      contextNote = 'de nuestra línea de **Refrescantes**';
    } else if (/alcohol|cerveza|vino|singani|fiesta|brindis|reunion|reunión/.test(q)) {
      filtered = filtered.filter((p) => p.category === 'alcoholicas');
      contextNote = 'de nuestra línea de **Alcohólicas**';
    }

    if (maxBudget && maxBudget > 0) {
      const underBudget = filtered.filter((p) => p.price <= maxBudget);
      if (underBudget.length > 0) {
        filtered = underBudget;
        contextNote += ` con precio de hasta **Bs. ${maxBudget}**`;
      } else {
        const cheapest = [...products].sort((a, b) => a.price - b.price).slice(0, 3);
        return {
          reply: `No encontré bebidas ${contextNote || 'en el catálogo'} por menos de Bs. ${maxBudget}, pero nuestras opciones más económicas empiezan en **Bs. ${cheapest[0]?.price}**:`,
          suggestedProducts: cheapest,
        };
      }
    }

    if (/barat|econom|menor precio|oferta/.test(q)) {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (/premium|caro|mejor|exclusiv|regalo/.test(q)) {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    const exactMatches = products.filter((p) =>
      q.includes(p.name.toLowerCase()),
    );
    const suggestions =
      exactMatches.length > 0 ? exactMatches : filtered.slice(0, 4);

    if (suggestions.length === 0) {
      return {
        reply:
          'Tenemos 24 bebidas organizadas en **Energizantes**, **Refrescantes** y **Alcohólicas**. Puedes preguntarme por presupuesto (ej. "menos de 100 Bs"), por categoría o por métodos de pago.',
        suggestedProducts: products.slice(0, 4),
      };
    }

    const listText = suggestions
      .map((s) => `• **${s.name}** (Bs. ${s.price} — Stock: ${s.stock})`)
      .join('\n');

    return {
      reply: `¡Con gusto! Te recomiendo estas opciones ${contextNote || 'destacadas del catálogo'}:\n${listText}\nPuedes agregarlas directo al carrito desde las tarjetas.`,
      suggestedProducts: suggestions,
    };
  }

  private pickSuggestedProducts(
    rawMessage: string,
    products: Array<{
      id: number;
      slug: string;
      name: string;
      price: number;
      stock: number;
      image: string;
      category: string;
      description: string | null;
    }>,
  ) {
    const q = rawMessage.toLowerCase();
    const byName = products.filter((p) => q.includes(p.name.toLowerCase()));
    if (byName.length > 0) return byName.slice(0, 4);

    if (/energiz/.test(q)) {
      return products.filter((p) => p.category === 'energizantes').slice(0, 4);
    }
    if (/refresc|gaseos|jugo/.test(q)) {
      return products.filter((p) => p.category === 'refrescantes').slice(0, 4);
    }
    if (/alcohol|cerveza|vino|singani/.test(q)) {
      return products.filter((p) => p.category === 'alcoholicas').slice(0, 4);
    }
    return products.slice(0, 3);
  }
}
