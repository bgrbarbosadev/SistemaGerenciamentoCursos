import { del, get, list, put } from '@vercel/blob';
import { Readable } from 'node:stream';
import type { ReadableStream } from 'node:stream/web';
import type { ArquivoGuardado, Meio } from './meio';

/** Vercel Blob em modo privado: os arquivos só saem pelo servidor, que confere quem está pedindo. */
export class MeioBlob implements Meio {
  constructor(private readonly token: string) {}

  async guardar(chave: string, conteudo: Buffer) {
    await put(chave, conteudo, { access: 'private', token: this.token, addRandomSuffix: false, allowOverwrite: true });
  }

  async ler(chave: string) {
    const resposta = await get(chave, { access: 'private', token: this.token, useCache: false });
    return resposta?.stream ? Readable.fromWeb(resposta.stream as ReadableStream) : null;
  }

  async apagar(chave: string) {
    await del(chave, { token: this.token });
  }

  async listar(prefixo: string) {
    const itens: ArquivoGuardado[] = [];
    let cursor: string | undefined;
    do {
      const pagina = await list({ prefix: prefixo, token: this.token, cursor });
      itens.push(...pagina.blobs.map((b) => ({ chave: b.pathname, tamanho: b.size, data: b.uploadedAt })));
      cursor = pagina.hasMore ? pagina.cursor : undefined;
    } while (cursor);
    return itens;
  }
}
