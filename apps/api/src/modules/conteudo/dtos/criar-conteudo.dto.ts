import { IsOptional, IsString, MaxLength } from 'class-validator';
import { SalvarConteudoDto } from './salvar-conteudo.dto';

export class CriarConteudoDto extends SalvarConteudoDto {
  /** Arquivo já enviado direto ao armazenamento, em lugar do anexo no próprio pedido. */
  @IsOptional() @IsString() @MaxLength(200)
  chaveEnvio?: string;

  @IsOptional() @IsString() @MaxLength(255)
  nomeArquivo?: string;
}
