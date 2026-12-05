import { IsOptional, IsString, Length } from 'class-validator';

export class CriarBackupDto {
  /** Necessária somente quando não há BACKUP_SENHA no servidor. */
  @IsOptional()
  @IsString()
  @Length(12, 200, { message: 'A senha do backup precisa de ao menos 12 caracteres' })
  senha?: string;
}
