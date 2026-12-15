import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SendTelegramDto } from './dto/telegram.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly configService: ConfigService) {}

  getTelegramConfig() {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN') || '';
    const chatId = this.configService.get<string>('TELEGRAM_CHAT_ID') || '';
    const githubUrl = this.configService.get<string>('GITHUB_REPO_URL') || '';
    const deployUrl =
      this.configService.get<string>('DEPLOY_PUBLIC_URL') || '';

    return {
      configured: Boolean(token.trim() && chatId.trim()),
      chatIdMasked: chatId
        ? `${chatId.slice(0, 3)}***${chatId.slice(-2)}`
        : null,
      githubUrl,
      deployUrl,
    };
  }

  async sendTelegramReport(dto: SendTelegramDto) {
    const botToken = (
      dto.botToken ||
      this.configService.get<string>('TELEGRAM_BOT_TOKEN') ||
      ''
    ).trim();
    const chatId = (
      dto.chatId ||
      this.configService.get<string>('TELEGRAM_CHAT_ID') ||
      ''
    ).trim();
    const githubUrl = (
      dto.githubUrl ||
      this.configService.get<string>('GITHUB_REPO_URL') ||
      'No especificada'
    ).trim();
    const deployUrl = (
      dto.deployUrl ||
      this.configService.get<string>('DEPLOY_PUBLIC_URL') ||
      'No especificada'
    ).trim();

    const text = [
      '🍹 *Distribuidora de Bebidas — Entrega del Proyecto*',
      '',
      `📦 *Repositorio GitHub:* ${githubUrl}`,
      `🌐 *URL Despliegue Público:* ${deployUrl}`,
      dto.customNote ? `📝 *Nota:* ${dto.customNote}` : null,
      `🕒 *Fecha:* ${new Date().toLocaleString('es-BO')}`,
    ]
      .filter(Boolean)
      .join('\n');

    if (!botToken || !chatId) {
      throw new BadRequestException({
        message:
          'Falta configurar TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID (en backend/.env o en el formulario).',
        previewMessage: text,
      });
    }

    const isEdit = Boolean(dto.editMessageId);
    const endpoint = isEdit
      ? `https://api.telegram.org/bot${botToken}/editMessageText`
      : `https://api.telegram.org/bot${botToken}/sendMessage`;

    const payload: Record<string, any> = {
      chat_id: chatId,
      text,
      parse_mode: 'Markdown',
      disable_web_page_preview: false,
    };
    if (isEdit) {
      payload.message_id = dto.editMessageId;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data: any = await response.json();
    if (!response.ok || !data?.ok) {
      throw new BadRequestException(
        `Error de Telegram API: ${data?.description || response.statusText}`,
      );
    }

    return {
      action: isEdit ? 'edited' : 'sent',
      message: isEdit
        ? `Mensaje #${dto.editMessageId} actualizado en el Inbox de Telegram con la nueva URL.`
        : 'Mensaje enviado correctamente al Inbox de Telegram.',
      telegramMessageId: data.result?.message_id || dto.editMessageId,
      sentText: text,
    };
  }
}
