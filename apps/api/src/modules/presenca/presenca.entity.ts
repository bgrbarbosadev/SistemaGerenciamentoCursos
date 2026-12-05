export interface Aula {
  id: string;
  turmaId: string;
  data: Date;
  presentes: string[];
}

export interface Frequencia {
  matriculaId: string;
  pessoaId: string;
  nome: string;
  situacao: 'CURSANDO' | 'CONCLUIDO' | 'DESISTENTE';
  presencas: number;
  percentual: number;
  atingiuMinimo: boolean;
}
