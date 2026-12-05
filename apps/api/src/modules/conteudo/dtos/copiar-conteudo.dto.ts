import { IsUUID } from 'class-validator';

export class CopiarConteudoDto {
  @IsUUID(undefined, { message: 'Escolha a turma de origem' })
  origemTurmaId: string;
}
