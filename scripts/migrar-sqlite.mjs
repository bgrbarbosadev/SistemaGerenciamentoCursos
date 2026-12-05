// Copia os dados do antigo banco SQLite para o PostgreSQL de DATABASE_URL, que precisa estar vazio.
// Os anexos vão junto para o Vercel Blob quando BLOB_READ_WRITE_TOKEN está definida.
// Uso: npm run migrar:sqlite [-- caminho/do/dev.db]     (o arquivo SQLite não é alterado)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const api = fileURLToPath(new URL('../apps/api/', import.meta.url));
const requerer = createRequire(join(api, 'package.json'));

async function executar() {
  const ambiente = join(api, '.env');
  if (existsSync(ambiente)) process.loadEnvFile(ambiente);
  const origem = resolve(process.argv[2] ?? join(api, 'prisma/dev.db'));
  if (!existsSync(origem)) throw new Error(`Banco SQLite não encontrado: ${origem}`);
  const { TABELAS, acessoA } = requerer('./dist/modules/backup/tabelas.js');
  const { Prisma, PrismaClient } = requerer('@prisma/client');

  const sqlite = new DatabaseSync(origem, { readOnly: true });
  const prisma = new PrismaClient();
  try {
    if (await prisma.pessoa.count()) throw new Error('O PostgreSQL já tem dados. A cópia só é feita para um banco vazio.');
    await prisma.$transaction(
      async (tx) => {
        for (const tabela of TABELAS) {
          const campos = Prisma.dmmf.datamodel.models.find((m) => m.name === tabela).fields.filter((f) => f.kind !== 'object');
          // Tabelas e colunas criadas depois do banco antigo ficam com o valor padrão.
          if (!sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(tabela)) continue;
          const linhas = sqlite.prepare(`SELECT * FROM "${tabela}"`).all().map((linha) =>
            Object.fromEntries(campos.filter((c) => c.name in linha).map((c) => [c.name, converter(linha[c.name], c.type)])),
          );
          for (let i = 0; i < linhas.length; i += 500) await acessoA(tx, tabela).createMany({ data: linhas.slice(i, i + 500) });
          console.log(`${tabela}: ${linhas.length}`);
        }
      },
      { timeout: 120_000, maxWait: 20_000 },
    );
    if (process.env.BLOB_READ_WRITE_TOKEN) await enviarArquivos();
  } finally {
    sqlite.close();
    await prisma.$disconnect();
  }
}

/** O SQLite guarda datas como número e verdadeiro/falso como 1/0. */
function converter(valor, tipo) {
  if (valor === null) return null;
  if (tipo === 'Boolean') return Boolean(valor);
  if (tipo === 'DateTime') return new Date(typeof valor === 'string' && !/Z|[+-]\d\d:\d\d$/.test(valor) ? `${valor.replace(' ', 'T')}Z` : valor);
  return typeof valor === 'bigint' ? Number(valor) : valor;
}

async function enviarArquivos() {
  const { put } = requerer('@vercel/blob');
  const pasta = resolve(api, process.env.ARMAZENAMENTO_DIR || './uploads');
  if (!existsSync(pasta)) return;
  const arquivos = readdirSync(pasta, { recursive: true }).map((n) => join(pasta, n)).filter((c) => statSync(c).isFile());
  for (const caminho of arquivos) {
    const chave = relative(pasta, caminho).split(sep).join('/');
    await put(chave, readFileSync(caminho), { access: 'private', addRandomSuffix: false, allowOverwrite: true });
  }
  console.log(`Arquivos enviados ao Vercel Blob: ${arquivos.length}`);
}

executar().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
});
