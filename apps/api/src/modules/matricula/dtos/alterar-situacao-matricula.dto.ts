import { IsIn } from 'class-validator';

export class AlterarSituacaoMatriculaDto {
  // "Concluído" é atribuído pelo encerramento da turma.
  @IsIn(['CURSANDO', 'DESISTENTE'], { message: 'Situação inválida' })
  situacao: 'CURSANDO' | 'DESISTENTE';
}
