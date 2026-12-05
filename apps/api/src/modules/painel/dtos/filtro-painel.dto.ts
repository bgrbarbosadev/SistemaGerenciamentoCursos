import { IsOptional, Matches } from 'class-validator';

const DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Período opcional, pelas datas das aulas. */
export class FiltroPainelDto {
  @IsOptional()
  @Matches(DATA, { message: 'Data inicial inválida' })
  de?: string;

  @IsOptional()
  @Matches(DATA, { message: 'Data final inválida' })
  ate?: string;
}
