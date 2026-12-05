import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EmailService } from './commons/email/email.service';

/** Confere a configuração de e-mail. Uso: npm run email:teste -- destino@exemplo.com */
async function testar() {
  const para = process.argv[2];
  if (!para) throw new Error('Informe o destinatário: npm run email:teste -- destino@exemplo.com');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  try {
    await app.get(EmailService).enviar({ para, assunto: 'Teste de e-mail', texto: 'Se você recebeu esta mensagem, o envio está funcionando.' });
    console.log(process.env.SMTP_URL ? `Mensagem enviada para ${para}.` : 'SMTP_URL vazio: nada foi enviado de verdade.');
  } finally {
    await app.close();
  }
}

testar().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
