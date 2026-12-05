// Cópia criptografada do banco SQLite e dos arquivos enviados. Uso: npm run backup
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { cifrar } from './cifra.mjs';
import { api, carregarEnv, tar } from './comum.mjs';

const NOME = /^backup-\d{8}-\d{6}\.bin$/;

async function executar() {
  const senha = carregarEnv();
  const url = process.env.DATABASE_URL ?? '';
  if (!url.startsWith('file:')) throw new Error('Este backup atende ao SQLite. Para outro banco, use a ferramenta dele (ex.: pg_dump).');
  const banco = resolve(api, 'prisma', url.slice('file:'.length));
  if (!existsSync(banco)) throw new Error(`Banco não encontrado: ${banco}`);
  const arquivos = resolve(api, process.env.ARMAZENAMENTO_DIR || './uploads');
  const destino = resolve(api, process.env.BACKUP_DIR || '../../backups');
  const manter = Math.max(1, Number(process.env.BACKUP_MANTER || 30));

  const temporaria = mkdtempSync(join(tmpdir(), 'backup-'));
  try {
    const conteudo = join(temporaria, 'conteudo');
    mkdirSync(join(conteudo, 'uploads'), { recursive: true });
    // VACUUM INTO gera uma cópia consistente mesmo com o sistema em uso.
    const { PrismaClient } = createRequire(join(api, 'package.json'))('@prisma/client');
    const prisma = new PrismaClient({ datasourceUrl: `file:${banco}` });
    try {
      await prisma.$executeRawUnsafe(`VACUUM INTO '${join(conteudo, 'banco.db').replaceAll("'", "''")}'`);
    } finally {
      await prisma.$disconnect();
    }
    if (existsSync(arquivos)) cpSync(arquivos, join(conteudo, 'uploads'), { recursive: true });
    const compactado = join(temporaria, 'conteudo.tar.gz');
    tar('-czf', compactado, '-C', conteudo, '.');

    mkdirSync(destino, { recursive: true });
    const agora = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
    const final = join(destino, `backup-${agora}.bin`);
    await cifrar(compactado, final, senha);
    console.log(`Backup criado: ${final} (${Math.ceil(statSync(final).size / 1024)} KB)`);

    // Apaga somente backups antigos criados por este script.
    for (const antigo of readdirSync(destino).filter((n) => NOME.test(n)).sort().slice(0, -manter)) {
      rmSync(join(destino, antigo));
      console.log(`Backup antigo removido: ${antigo}`);
    }
  } finally {
    rmSync(temporaria, { recursive: true, force: true });
  }
}

executar().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
});
