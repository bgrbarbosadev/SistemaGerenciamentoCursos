export interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  APP_URL: string;
  PORT: number;
  NODE_ENV: string;
  SMTP_URL?: string;
  EMAIL_REMETENTE: string;
  ARMAZENAMENTO_DIR: string;
  WEB_DIR: string;
  TRUST_PROXY: number;
  CEP_URL: string;
  BACKUP_SENHA?: string;
  BACKUP_DIR?: string;
  ASSINATURA_COORDENACAO_NOME?: string;
  ASSINATURA_PASTOR_NOME?: string;
}

export function validarEnv(valores: Record<string, unknown>): Env {
  const ler = (nome: string) => String(valores[nome] ?? '').trim();
  const NODE_ENV = ler('NODE_ENV') || 'production';
  const obrigatorias = ['DATABASE_URL', 'JWT_SECRET', 'APP_URL'];
  if (NODE_ENV !== 'development') obrigatorias.push('SMTP_URL');
  const faltando = obrigatorias.filter((nome) => !ler(nome));
  if (faltando.length) throw new Error(`Variáveis de ambiente ausentes: ${faltando.join(', ')}`);
  if (ler('JWT_SECRET').length < 32) throw new Error('JWT_SECRET precisa de ao menos 32 caracteres');
  return {
    ...valores,
    DATABASE_URL: ler('DATABASE_URL'),
    JWT_SECRET: ler('JWT_SECRET'),
    APP_URL: ler('APP_URL').replace(/\/$/, ''),
    PORT: Number(ler('PORT') || 3000),
    NODE_ENV,
    SMTP_URL: ler('SMTP_URL') || undefined,
    EMAIL_REMETENTE: ler('EMAIL_REMETENTE') || 'nao-responda@localhost',
    ARMAZENAMENTO_DIR: ler('ARMAZENAMENTO_DIR') || './uploads',
    WEB_DIR: ler('WEB_DIR') || '../web/dist',
    TRUST_PROXY: Number(ler('TRUST_PROXY') || 0),
    CEP_URL: (ler('CEP_URL') || 'https://viacep.com.br/ws').replace(/\/$/, ''),
  };
}
