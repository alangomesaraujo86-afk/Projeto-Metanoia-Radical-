import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { env } from '../config/env.js';
import type { Email } from './templates.js';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly client = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : undefined;

  /** Nunca lança: quem chama decide o que fazer quando o envio não acontece. */
  async send(to: string, email: Email): Promise<{ sent: boolean }> {
    if (!this.client || !env.MAIL_FROM) {
      this.logger.warn(`Resend não configurado; "${email.subject}" não foi enviado.`);
      return { sent: false };
    }
    try {
      const { error } = await this.client.emails.send({ from: env.MAIL_FROM, to, ...email });
      if (error) throw new Error(error.message);
      return { sent: true };
    } catch (error) {
      this.logger.error(`Falha ao enviar "${email.subject}": ${(error as Error).message}`);
      return { sent: false };
    }
  }
}
