import type { Conteudo } from '../conteudo.entity';

/** A chave interna do armazenamento não sai do servidor. */
export function responderConteudo({ arquivo, ...conteudo }: Conteudo) {
  return { ...conteudo, arquivo: arquivo && { nome: arquivo.nomeOriginal, tamanho: arquivo.tamanho } };
}

export type ConteudoRespostaDto = ReturnType<typeof responderConteudo>;
