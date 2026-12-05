export interface IndicadorCurso {
  id: string;
  nome: string;
  /** Alunos cursando em turmas abertas; com período, os das turmas com aulas nele. */
  matriculados: number;
  /** Percentual de presenças sobre as aulas registradas; nulo enquanto não houver chamada. */
  frequencia: number | null;
  frequenciaMinima: number;
}

export interface Indicadores {
  cursos: number;
  /** Turmas abertas; com período, as que tiveram aulas nele. */
  turmas: number;
  aulas: number;
  alunosMatriculados: number;
  frequenciaMedia: number | null;
  porCurso: IndicadorCurso[];
}
