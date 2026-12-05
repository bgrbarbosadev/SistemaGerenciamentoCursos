import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const TAMANHO = 64;
const OPCOES = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derivar(senha: string, sal: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(senha.normalize('NFKC'), sal, TAMANHO, OPCOES, (erro, chave) =>
      erro ? reject(erro) : resolve(chave),
    );
  });
}

export async function gerarHashSenha(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const chave = await derivar(senha, sal);
  return `${sal.toString('base64')}:${chave.toString('base64')}`;
}

export async function conferirSenha(senha: string, hash: string): Promise<boolean> {
  const [sal, chave] = hash.split(':');
  if (!sal || !chave) return false;
  const esperado = Buffer.from(chave, 'base64');
  const obtido = await derivar(senha, Buffer.from(sal, 'base64'));
  return esperado.length === obtido.length && timingSafeEqual(esperado, obtido);
}
