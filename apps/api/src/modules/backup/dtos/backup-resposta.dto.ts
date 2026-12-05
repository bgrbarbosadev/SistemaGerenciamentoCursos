import type { Backup } from '../backup.entity';

export interface BackupsRespostaDto {
  senhaConfigurada: boolean;
  arquivos: Backup[];
}
