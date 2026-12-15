import { useState } from 'react';
import { Bot, Send, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Product } from '../types';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  products?: Product[];
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: '¡Hola! Soy tu asistente de Distribuidora de Bebidas. Pregúntame por bebidas según tu presupuesto en Bs., categoría o métodos de pago.',
    },
  ]);
  const { addItem } = useCart();

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await api.post<{
        reply: string;
        suggestedProducts: Product[];
      }>('/assistant/chat', { message: query });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.data.reply,
          products: res.data.suggestedProducts,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'No pude consultar el catálogo en este momento. Verifica que el backend esté activo.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[340px] sm:w-[390px] h-[500px] rounded-2xl bg-slate-900 border border-white/15 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold">
              <Bot className="w-5 h-5" />
              <span>Asistente Inteligente</span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-black/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-950/70">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs sm:text-sm whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-orange-500 text-slate-950 font-medium'
                      : 'bg-slate-800 text-slate-100 border border-white/10'
                  }`}
                >
                  {m.text}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 grid grid-cols-1 gap-1.5 w-full max-w-[90%]">
                    {m.products.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between bg-slate-800/90 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">{p.name}</p>
                          <p className="text-amber-400">Bs. {p.price}</p>
                        </div>
                        <button
                          onClick={() => addItem(p, 1)}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold"
                        >
                          <ShoppingBag className="w-3 h-3" /> +1
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-400 animate-pulse">
                Analizando catálogo en MySQL...
              </div>
            )}
          </div>

          <div className="px-3 pt-2 flex gap-1.5 flex-wrap bg-slate-900 border-t border-white/10">
            {['Energizantes < 150 Bs', 'Para fiesta', 'Métodos de pago'].map(
              (chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="text-[11px] px-2 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200"
                >
                  {chip}
                </button>
              ),
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-slate-900 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej. Bebidas menores a 100 Bs..."
              className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-orange-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-slate-950"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 text-slate-950 font-bold shadow-xl hover:scale-105 transition-transform"
        >
          <Sparkles className="w-5 h-5" />
          <span className="hidden sm:inline">Asistente IA</span>
        </button>
      )}
    </div>
  );
}
