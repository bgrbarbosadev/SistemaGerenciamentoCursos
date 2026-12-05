import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const api = fileURLToPath(new URL('../apps/api/', import.meta.url));

export function carregarEnv() {
  const arquivo = join(api, '.env');
  if (existsSync(arquivo)) process.loadEnvFile(arquivo);
  const senha = process.env.BACKUP_SENHA ?? '';
  if (senha.length < 12) throw new Error('Defina BACKUP_SENHA (ao menos 12 caracteres) em apps/api/.env');
  return senha;
}

/** No Windows, usa o tar do próprio sistema, que entende caminhos como C:\... */
export function tar(...argumentos) {
  const programa = process.platform === 'win32' ? join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar';
  execFileSync(programa, argumentos, { stdio: 'inherit' });
}
