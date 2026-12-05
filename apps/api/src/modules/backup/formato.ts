// Arquivo de backup: marca, sal, vetor inicial, conteúdo cifrado (AES-256-GCM) e etiqueta de verificação.
// O conteúdo, compactado, é: tamanho do índice, índice em JSON (tabelas e lista de arquivos) e os arquivos em sequência.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import type { Tabelas } from './tabelas';

const MARCA = Buffer.from('GCBK2');
const MARCA_ANTIGA = Buffer.from('GCBK1');
const CABECALHO = MARCA.length + 16 + 12;
const ETIQUETA = 16;
const chave = (senha: string, sal: Buffer) => scryptSync(senha, sal, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

export interface Pacote {
  tabelas: Tabelas;
  arquivos: { chave: string; dados: Buffer }[];
}

/** Backup que não pode ser usado: a mensagem é mostrada a quem pediu a restauração. */
export class BackupInvalido extends Error {}

export async function empacotar({ tabelas, arquivos }: Pacote, senha: string): Promise<Buffer> {
  const indice = Buffer.from(JSON.stringify({ tabelas, arquivos: arquivos.map((a) => ({ chave: a.chave, tamanho: a.dados.length })) }));
  const tamanho = Buffer.alloc(4);
  tamanho.writeUInt32BE(indice.length);
  const compactado = await promisify(gzip)(Buffer.concat([tamanho, indice, ...arquivos.map((a) => a.dados)]));
  const sal = randomBytes(16);
  const vetor = randomBytes(12);
  const cifra = createCipheriv('aes-256-gcm', chave(senha, sal), vetor);
  return Buffer.concat([MARCA, sal, vetor, cifra.update(compactado), cifra.final(), cifra.getAuthTag()]);
}

export async function desempacotar(arquivo: Buffer, senha: string): Promise<Pacote> {
  const marca = arquivo.subarray(0, MARCA.length);
  if (marca.equals(MARCA_ANTIGA)) throw new BackupInvalido('Este backup é da versão anterior do sistema (SQLite) e não pode ser restaurado aqui.');
  if (arquivo.length <= CABECALHO + ETIQUETA || !marca.equals(MARCA)) throw new BackupInvalido('Senha incorreta, ou o arquivo não é um backup deste sistema.');
  const sal = arquivo.subarray(MARCA.length, MARCA.length + 16);
  const cifra = createDecipheriv('aes-256-gcm', chave(senha, sal), arquivo.subarray(MARCA.length + 16, CABECALHO));
  cifra.setAuthTag(arquivo.subarray(-ETIQUETA));
  let conteudo: Buffer;
  try {
    conteudo = await promisify(gunzip)(Buffer.concat([cifra.update(arquivo.subarray(CABECALHO, -ETIQUETA)), cifra.final()]));
  } catch {
    throw new BackupInvalido('Senha incorreta, ou o arquivo não é um backup deste sistema.');
  }
  const fimDoIndice = 4 + conteudo.readUInt32BE(0);
  const indice = JSON.parse(conteudo.toString('utf8', 4, fimDoIndice)) as { tabelas: Tabelas; arquivos: { chave: string; tamanho: number }[] };
  let posicao = fimDoIndice;
  return {
    tabelas: indice.tabelas,
    arquivos: indice.arquivos.map((a) => ({ chave: a.chave, dados: conteudo.subarray(posicao, (posicao += a.tamanho)) })),
  };
}
