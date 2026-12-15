import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink, Send } from 'lucide-react';
import { api, getSwaggerUrl } from '../services/api';

export function IntegrationsPage() {
  const [githubUrl, setGithubUrl] = useState(
    'https://github.com/tu-usuario/distribuidora-bebidas',
  );
  const [deployUrl, setDeployUrl] = useState(
    'https://distribuidora-bebidas.vercel.app',
  );
  const [customNote, setCustomNote] = useState(
    'Proyecto Distribuidora de Bebidas (NestJS + React + MySQL/XAMPP + Docker + K8s)',
  );
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [editMessageId, setEditMessageId] = useState('');
  const [configured, setConfigured] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .get<{
        configured: boolean;
        githubUrl: string;
        deployUrl: string;
      }>('/notifications/telegram/config')
      .then((res) => {
        setConfigured(res.data.configured);
        if (res.data.githubUrl) setGithubUrl(res.data.githubUrl);
        if (res.data.deployUrl) setDeployUrl(res.data.deployUrl);
      })
      .catch(() => {});
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    setSending(true);

    try {
      const res = await api.post<{
        message: string;
        telegramMessageId?: number;
        sentText: string;
      }>('/notifications/telegram', {
        githubUrl: githubUrl.trim(),
        deployUrl: deployUrl.trim() || undefined,
        customNote: customNote.trim() || undefined,
        botToken: botToken.trim() || undefined,
        chatId: chatId.trim() || undefined,
        editMessageId: editMessageId.trim()
          ? Number(editMessageId.trim())
          : undefined,
      });
      if (res.data.telegramMessageId) {
        setEditMessageId(String(res.data.telegramMessageId));
      }
      setStatusMsg(
        `${res.data.message}${res.data.telegramMessageId ? ` (ID: ${res.data.telegramMessageId})` : ''}`,
      );
    } catch (err: any) {
      const data = err?.response?.data;
      setErrorMsg(
        data?.message || 'Error al enviar el mensaje al Inbox de Telegram.',
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">
          Documentación Swagger y Envío a Telegram
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Requisitos 15, 16 y 17: OpenAPI Swagger + envío de URLs de GitHub y Despliegue al Inbox de Telegram.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-white font-bold text-xl">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            Swagger / OpenAPI
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">
            Todos los endpoints del backend NestJS están documentados e
            interactivos con esquema Bearer JWT en Swagger UI.
          </p>
          <a
            href={getSwaggerUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-sm"
          >
            Abrir Swagger UI
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <form
          onSubmit={handleSend}
          className="bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-sky-400" />
              Enviar URLs a Telegram
            </h2>
            {configured && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> .env listo
              </span>
            )}
          </div>

          {statusMsg && (
            <div className="p-3 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs">
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/20 border border-red-400/40 text-red-200 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              URL Repositorio GitHub
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              URL Pública Desplegada (Render / Vercel / Netlify)
            </label>
            <input
              type="url"
              value={deployUrl}
              onChange={(e) => setDeployUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Bot Token (opcional si está en .env)
              </label>
              <input
                type="password"
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
                placeholder="123456:ABC-..."
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Chat ID (opcional si está en .env)
              </label>
              <input
                type="text"
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
                placeholder="Ej. 987654321"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Nota adicional
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Editar mensaje previo (ID opcional)
              </label>
              <input
                type="number"
                value={editMessageId}
                onChange={(e) => setEditMessageId(e.target.value)}
                placeholder="Vacío = nuevo mensaje"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {sending
              ? 'Procesando en Telegram...'
              : editMessageId.trim()
                ? `Actualizar mensaje #${editMessageId} en Telegram`
                : 'Enviar al Inbox de Telegram'}
          </button>
        </form>
      </div>
    </div>
  );
}
