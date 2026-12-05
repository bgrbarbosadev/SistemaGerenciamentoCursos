import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

/** O backup vem como arquivo enviado ou pelo nome de um dos guardados no servidor. */
export class RestaurarBackupDto {
  @IsOptional()
  @Matches(/^backup-\d{8}-\d{6}\.bin$/, { message: 'Backup não encontrado' })
  nome?: string;

  /** Senha com que o backup foi criado. Dispensada quando é a do servidor. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  senha?: string;
}
