import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Env } from '../../config/env';

/**
 * Armazenamento em disco, para o desenvolvimento ou o computador da igreja.
 * Na nuvem, trocar por uma implementação compatível com S3 mantendo estes métodos.
 */
@Injectable()
export class ArmazenamentoService {
  constructor(private readonly config: ConfigService<Env, true>) {}

  /** A chave é sempre gerada aqui; o nome enviado pelo usuário nunca vira caminho. */
  async salvar(conteudo: Buffer): Promise<string> {
    const chave = randomUUID();
    await mkdir(this.pasta(), { recursive: true });
    await writeFile(join(this.pasta(), chave), conteudo);
    return chave;
  }

  async ler(chave: string) {
    const caminho = join(this.pasta(), chave);
    await access(caminho).catch(() => {
      throw new NotFoundException('Arquivo não encontrado no armazenamento');
    });
    return createReadStream(caminho);
  }

  async apagar(chave: string): Promise<void> {
    await rm(join(this.pasta(), chave), { force: true });
  }

  private pasta() {
    return resolve(this.config.get('ARMAZENAMENTO_DIR', { infer: true }));
  }
}
