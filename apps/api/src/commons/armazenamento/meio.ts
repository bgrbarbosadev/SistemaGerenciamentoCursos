import type { Readable } from 'node:stream';

export interface ArquivoGuardado {
  chave: string;
  tamanho: number;
  data: Date;
}

/** Onde os arquivos ficam de fato: disco ou Vercel Blob. */
export interface Meio {
  guardar(chave: string, conteudo: Buffer): Promise<void>;
  /** Nulo quando não existe. */
  ler(chave: string): Promise<Readable | null>;
  apagar(chave: string): Promise<void>;
  /** Arquivos de uma "pasta", como "backups/". */
  listar(prefixo: string): Promise<ArquivoGuardado[]>;
}
