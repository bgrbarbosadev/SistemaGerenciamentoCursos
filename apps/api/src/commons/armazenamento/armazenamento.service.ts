import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { buffer } from 'node:stream/consumers';
import type { Env } from '../../config/env';
import type { Meio } from './meio';
import { MeioBlob } from './meio-blob';
import { MeioDisco } from './meio-disco';

// A partir de dist/commons/armazenamento.
const API = resolve(__dirname, '../../..');
const CHAVE = /^(?!.*\.\.)[\w-][\w./-]*$/;

/** Arquivos do sistema: no Vercel Blob quando há BLOB_READ_WRITE_TOKEN, senão em disco. */
@Injectable()
export class ArmazenamentoService {
  private readonly meio: Meio;
  /** Verdadeiro quando o navegador pode enviar arquivos grandes direto ao armazenamento. */
  readonly envioDireto: boolean;

  constructor(config: ConfigService<Env, true>) {
    const token = config.get('BLOB_READ_WRITE_TOKEN', { infer: true });
    this.envioDireto = !!token;
    this.meio = token
      ? new MeioBlob(token)
      : new MeioDisco(resolve(config.get('ARMAZENAMENTO_DIR', { infer: true })), resolve(API, config.get('BACKUP_DIR', { infer: true })));
  }

  /** A chave é gerada aqui; o nome enviado pelo usuário nunca vira caminho. */
  async salvar(conteudo: Buffer): Promise<string> {
    const chave = randomUUID();
    await this.guardar(chave, conteudo);
    return chave;
  }

  guardar(chave: string, conteudo: Buffer) {
    return this.meio.guardar(conferida(chave), conteudo);
  }

  async ler(chave: string) {
    const fluxo = await this.meio.ler(conferida(chave));
    if (!fluxo) throw new NotFoundException('Arquivo não encontrado no armazenamento');
    return fluxo;
  }

  async lerTudo(chave: string): Promise<Buffer | null> {
    const fluxo = await this.meio.ler(conferida(chave));
    return fluxo ? buffer(fluxo) : null;
  }

  apagar(chave: string) {
    return this.meio.apagar(conferida(chave));
  }

  listar(prefixo: string) {
    return this.meio.listar(conferida(prefixo));
  }
}

function conferida(chave: string) {
  if (!CHAVE.test(chave)) throw new Error(`Chave de arquivo inválida: ${chave}`);
  return chave;
}
