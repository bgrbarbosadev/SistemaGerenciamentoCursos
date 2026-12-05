import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import type { Env } from '../../config/env';

export interface Email {
  para: string;
  assunto: string;
  texto: string;
  anexos?: { nome: string; conteudo: Buffer }[];
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  async enviar({ para, assunto, texto, anexos = [] }: Email): Promise<void> {
    const smtp = this.config.get('SMTP_URL', { infer: true });
    if (!smtp) {
      // Só acontece em desenvolvimento: em produção o SMTP é obrigatório.
      const nomes = anexos.length ? `\nAnexos: ${anexos.map((a) => a.nome).join(', ')}` : '';
      this.logger.warn(`E-mail não enviado (sem SMTP)\nPara: ${para}\nAssunto: ${assunto}\n${texto}${nomes}`);
      return;
    }
    await createTransport(smtp).sendMail({
      from: this.config.get('EMAIL_REMETENTE', { infer: true }),
      to: para,
      subject: assunto,
      text: texto,
      attachments: anexos.map((a) => ({ filename: a.nome, content: a.conteudo })),
    });
  }
}
