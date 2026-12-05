import { IsIn, IsInt, IsUUID, Max, Min } from 'class-validator';

export class SalvarTurmaDto {
  @IsUUID(undefined, { message: 'Escolha o curso' })
  cursoId: string;

  @IsUUID(undefined, { message: 'Escolha o professor' })
  professorId: string;

  @IsIn([1, 2], { message: 'O semestre é 1 ou 2' })
  semestre: number;

  @IsInt() @Min(2000, { message: 'Ano inválido' }) @Max(2100, { message: 'Ano inválido' })
  ano: number;
}
