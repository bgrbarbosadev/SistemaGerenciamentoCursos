import { createReadStream } from 'node:fs';
import { access, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { ArquivoGuardado, Meio } from './meio';

const ausente = (erro: unknown) => (erro as NodeJS.ErrnoException).code === 'ENOENT';

/** Para o desenvolvimento ou um computador próprio. Os backups podem ficar em outra pasta (outro disco, por exemplo). */
export class MeioDisco implements Meio {
  constructor(
    private readonly arquivos: string,
    private readonly backups: string,
  ) {}

  async guardar(chave: string, conteudo: Buffer) {
    const destino = this.caminho(chave);
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, conteudo);
  }

  async ler(chave: string) {
    const caminho = this.caminho(chave);
    try {
      await access(caminho);
    } catch (erro) {
      if (ausente(erro)) return null;
      throw erro;
    }
    return createReadStream(caminho);
  }

  apagar(chave: string) {
    return rm(this.caminho(chave), { force: true });
  }

  async listar(prefixo: string): Promise<ArquivoGuardado[]> {
    let nomes: string[];
    try {
      nomes = await readdir(this.caminho(prefixo));
    } catch (erro) {
      if (ausente(erro)) return [];
      throw erro;
    }
    const itens = await Promise.all(
      nomes.map(async (nome) => {
        const dados = await stat(join(this.caminho(prefixo), nome));
        return dados.isFile() ? { chave: prefixo + nome, tamanho: dados.size, data: dados.mtime } : null;
      }),
    );
    return itens.filter((item) => item !== null);
  }

  private caminho(chave: string) {
    return chave.startsWith('backups/') ? join(this.backups, chave.slice('backups/'.length)) : join(this.arquivos, chave);
  }
}
