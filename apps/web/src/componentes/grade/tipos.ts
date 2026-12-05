import type { ReactNode } from 'react';

export interface Coluna<T> {
  titulo: string;
  celula: (item: T) => ReactNode;
  /** Texto usado no celular, onde a coluna aparece abaixo do nome. */
  resumo: (item: T) => string;
}

export interface Acao<T> {
  rotulo: string;
  estilo: 'principal' | 'perigo' | 'neutro';
  /** Uma ação é um endereço (`para`), uma opção entre várias (`opcao`) ou um comportamento (`executar`). */
  para?: (item: T) => string;
  executar?: (item: T) => Promise<void>;
  opcao?: { marcada: (item: T) => boolean; escolher: (item: T) => void };
  nome?: string;
  desativada?: (item: T) => boolean;
  dica?: (item: T) => string;
}

/** Primeira coluna da grade: o nome, com um detalhe abaixo. */
export interface Principal<T> {
  titulo: string;
  nome: (item: T) => string;
  detalhe: (item: T) => ReactNode;
}

export type Filtro = 'ativos' | 'inativos' | 'todos';
