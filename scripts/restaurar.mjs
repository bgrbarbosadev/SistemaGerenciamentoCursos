// Abre um backup em uma pasta NOVA, sem tocar no sistema em uso. Uso: npm run restaurar -- <arquivo> <pasta>
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { decifrar } from './cifra.mjs';
import { carregarEnv, tar } from './comum.mjs';

async function executar() {
  const [arquivo, pasta] = process.argv.slice(2);
  if (!arquivo || !pasta) throw new Error('Uso: npm run restaurar -- caminho/do/backup.bin pasta-nova');
  const senha = carregarEnv();
  const destino = resolve(pasta);
  if (existsSync(destino) && readdirSync(destino).length) throw new Error(`A pasta ${destino} não está vazia`);
  const temporaria = mkdtempSync(join(tmpdir(), 'restaurar-'));
  try {
    const compactado = join(temporaria, 'conteudo.tar.gz');
    await decifrar(resolve(arquivo), compactado, senha);
    mkdirSync(destino, { recursive: true });
    tar('-xzf', compactado, '-C', destino);
    console.log(`Restaurado em ${destino}: banco.db e a pasta uploads.`);
    console.log('Para usar: pare o sistema, guarde os atuais e copie estes para os locais do .env.');
  } finally {
    rmSync(temporaria, { recursive: true, force: true });
  }
}

executar().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
});
