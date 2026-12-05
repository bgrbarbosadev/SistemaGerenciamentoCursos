import { Prisma } from '@prisma/client';

/** Na ordem em que podem ser gravadas: cada tabela depois das que ela referencia. */
export const TABELAS = [
  'Pessoa', 'Usuario', 'TokenAcesso', 'Curso', 'PreRequisito', 'Turma', 'Matricula', 'Aula', 'Presenca',
  'Arquivo', 'Conteudo', 'Recado', 'EnvioEmail', 'RegistroAlteracao',
] as const;

export type Tabela = (typeof TABELAS)[number];
export type Linha = Record<string, unknown>;
export type Tabelas = Record<Tabela, Linha[]>;

interface Acesso {
  findMany(): Promise<Linha[]>;
  deleteMany(): Promise<unknown>;
  createMany(argumentos: { data: Linha[] }): Promise<unknown>;
}

export const acessoA = (banco: Prisma.TransactionClient, tabela: Tabela) =>
  (banco as unknown as Record<string, Acesso>)[tabela[0].toLowerCase() + tabela.slice(1)];

/** Nomes das colunas de uma tabela, conforme o schema atual. */
export const colunasDe = (tabela: Tabela) =>
  Prisma.dmmf.datamodel.models.find((m) => m.name === tabela)!.fields.filter((f) => f.kind !== 'object').map((f) => f.name);
