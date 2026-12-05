export type SituacaoMatricula = 'CURSANDO' | 'CONCLUIDO' | 'DESISTENTE';

export interface Matricula {
  id: string;
  turmaId: string;
  pessoaId: string;
  data: Date;
  situacao: SituacaoMatricula;
  alunoNome: string;
  alunoEmail: string;
  alunoTelefone: string;
  alunoWhatsapp: boolean;
  acessoPendente: boolean;
}
