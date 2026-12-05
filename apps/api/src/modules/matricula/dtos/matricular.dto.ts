import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class MatricularDto {
  @IsUUID(undefined, { message: 'Turma inválida' })
  turmaId: string;

  @IsUUID(undefined, { message: 'Escolha o aluno' })
  pessoaId: string;

  /** A secretaria decidiu matricular mesmo sem o pré-requisito concluído. */
  @IsOptional() @IsBoolean()
  ignorarPreRequisito?: boolean;
}
