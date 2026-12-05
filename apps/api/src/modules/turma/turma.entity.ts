export interface Turma {
  id: string;
  cursoId: string;
  cursoNome: string;
  professorId: string;
  professorNome: string;
  semestre: number;
  ano: number;
  situacao: 'ABERTA' | 'ENCERRADA';
  dataConclusao: Date | null;
}

export const nomeDaTurma = (t: Pick<Turma, 'semestre' | 'ano'>) => `SEMESTRE ${t.semestre}/${t.ano}`;
