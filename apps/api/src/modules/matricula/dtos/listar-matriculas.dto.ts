import { IsUUID } from 'class-validator';

export class ListarMatriculasDto {
  @IsUUID(undefined, { message: 'Informe a turma' })
  turmaId: string;
}
