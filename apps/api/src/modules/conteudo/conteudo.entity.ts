export type TipoConteudo = 'TEXTO' | 'ARQUIVO' | 'VIDEO' | 'EXERCICIO';

export interface Arquivo {
  id: string;
  nomeOriginal: string;
  tipo: string;
  tamanho: number;
  chave: string;
}

export interface Conteudo {
  id: string;
  turmaId: string;
  titulo: string;
  tipo: TipoConteudo;
  texto: string | null;
  link: string | null;
  arquivo: Arquivo | null;
}
