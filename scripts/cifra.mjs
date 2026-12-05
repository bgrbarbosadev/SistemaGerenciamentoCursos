// Formato do backup: marca, sal, vetor inicial, conteúdo cifrado (AES-256-GCM) e etiqueta de verificação.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { appendFile, open, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';

const MARCA = Buffer.from('GCBK1');
const CABECALHO = MARCA.length + 16 + 12;
const chave = (senha, sal) => scryptSync(senha, sal, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

export async function cifrar(origem, destino, senha) {
  const sal = randomBytes(16);
  const vetor = randomBytes(12);
  const cifra = createCipheriv('aes-256-gcm', chave(senha, sal), vetor);
  const saida = createWriteStream(destino, { flags: 'wx' });
  saida.write(Buffer.concat([MARCA, sal, vetor]));
  await pipeline(createReadStream(origem), cifra, saida);
  await appendFile(destino, cifra.getAuthTag());
}

export async function decifrar(origem, destino, senha) {
  const { size } = await stat(origem);
  if (size <= CABECALHO + 16) throw new Error('Este arquivo não é um backup do sistema');
  const arquivo = await open(origem);
  const cabecalho = Buffer.alloc(CABECALHO);
  const etiqueta = Buffer.alloc(16);
  try {
    await arquivo.read(cabecalho, 0, CABECALHO, 0);
    await arquivo.read(etiqueta, 0, 16, size - 16);
  } finally {
    await arquivo.close();
  }
  if (!cabecalho.subarray(0, MARCA.length).equals(MARCA)) throw new Error('Este arquivo não é um backup do sistema');
  const sal = cabecalho.subarray(MARCA.length, MARCA.length + 16);
  const cifra = createDecipheriv('aes-256-gcm', chave(senha, sal), cabecalho.subarray(MARCA.length + 16));
  cifra.setAuthTag(etiqueta);
  try {
    await pipeline(createReadStream(origem, { start: CABECALHO, end: size - 17 }), cifra, createWriteStream(destino));
  } catch {
    throw new Error('Senha incorreta ou arquivo corrompido');
  }
}
