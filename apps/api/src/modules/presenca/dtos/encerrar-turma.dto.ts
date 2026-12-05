import { IsISO8601, Matches } from 'class-validator';

export class EncerrarTurmaDto {
  @IsISO8601({ strict: true }, { message: 'Data de conclusão inválida' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Data de conclusão inválida' })
  dataConclusao: string;
}
