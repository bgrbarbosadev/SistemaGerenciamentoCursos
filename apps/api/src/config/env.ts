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
  BACKUP_DIR: string;
  BACKUP_MANTER: number;
  /** Presente: os arquivos vão para o Vercel Blob. */
  BLOB_READ_WRITE_TOKEN?: string;
  ASSINATURA_COORDENACAO_NOME?: string;
  ASSINATURA_PASTOR_NOME?: string;
}

export function validarEnv(valores: Record<string, unknown>): Env {
  const ler = (nome: string) => String(valores[nome] ?? '').trim();
  const NODE_ENV = ler('NODE_ENV') || 'production';
  const vercel = !!ler('VERCEL');
  // Sem APP_URL, a Vercel informa o endereço de produção do projeto.
  const endereco = ler('APP_URL') || (ler('VERCEL_PROJECT_PRODUCTION_URL') && `https://${ler('VERCEL_PROJECT_PRODUCTION_URL')}`);
  const obrigatorias = ['DATABASE_URL', 'JWT_SECRET'];
  // Na Vercel não há disco permanente.
  if (vercel) obrigatorias.push('BLOB_READ_WRITE_TOKEN');
  if (NODE_ENV !== 'development') obrigatorias.push('SMTP_URL');
  const faltando = obrigatorias.filter((nome) => !ler(nome));
  if (!endereco) faltando.push('APP_URL');
  if (faltando.length) throw new Error(`Variáveis de ambiente ausentes: ${faltando.join(', ')}`);
  if (ler('JWT_SECRET').length < 32) throw new Error('JWT_SECRET precisa de ao menos 32 caracteres');
  return {
    ...valores,
    DATABASE_URL: ler('DATABASE_URL'),
    JWT_SECRET: ler('JWT_SECRET'),
    APP_URL: endereco.replace(/\/$/, ''),
    PORT: Number(ler('PORT') || 3000),
    NODE_ENV,
    SMTP_URL: ler('SMTP_URL') || undefined,
    EMAIL_REMETENTE: ler('EMAIL_REMETENTE') || 'nao-responda@localhost',
    ARMAZENAMENTO_DIR: ler('ARMAZENAMENTO_DIR') || './uploads',
    WEB_DIR: ler('WEB_DIR') || '../web/dist',
    TRUST_PROXY: Number(ler('TRUST_PROXY') || (vercel ? 1 : 0)),
    BACKUP_DIR: ler('BACKUP_DIR') || '../../backups',
    BACKUP_MANTER: Math.max(1, Number(ler('BACKUP_MANTER') || 30)),
    BLOB_READ_WRITE_TOKEN: ler('BLOB_READ_WRITE_TOKEN') || undefined,
    CEP_URL: (ler('CEP_URL') || 'https://viacep.com.br/ws').replace(/\/$/, ''),
  };
}
