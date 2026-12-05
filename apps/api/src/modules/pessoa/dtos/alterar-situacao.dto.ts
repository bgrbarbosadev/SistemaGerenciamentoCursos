import { IsBoolean } from 'class-validator';

export class AlterarSituacaoDto {
  @IsBoolean()
  ativo: boolean;
}
