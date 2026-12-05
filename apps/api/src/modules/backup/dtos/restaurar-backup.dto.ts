import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { NOME } from '../regras';

/** O backup vem como anexo, como envio direto ao armazenamento ou pelo nome de um dos guardados. */
export class RestaurarBackupDto {
  @IsOptional()
  @Matches(NOME, { message: 'Backup não encontrado' })
  nome?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  chaveEnvio?: string;

  /** Senha com que o backup foi criado. Dispensada quando é a do servidor. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  senha?: string;
}
