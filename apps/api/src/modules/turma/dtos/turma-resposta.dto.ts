import { paraTexto } from '../../../commons/validadores/datas';
import { nomeDaTurma, Turma } from '../turma.entity';

export function responderTurma({ dataConclusao, ...turma }: Turma) {
  return { ...turma, nome: nomeDaTurma(turma), dataConclusao: paraTexto(dataConclusao) };
}

export type TurmaRespostaDto = ReturnType<typeof responderTurma>;
