import { IsIn, IsOptional, IsString, IsUrl, Length, MaxLength } from 'class-validator';
import { Texto } from '../../../commons/validadores/transformar';
import type { TipoConteudo } from '../conteudo.entity';

export class SalvarConteudoDto {
  @Texto() @IsString({ message: 'Informe o título' }) @Length(2, 150, { message: 'Informe o título' })
  titulo: string;

  @IsIn(['TEXTO', 'ARQUIVO', 'VIDEO', 'EXERCICIO'], { message: 'Tipo de conteúdo inválido' })
  tipo: TipoConteudo;

  @Texto() @IsOptional() @IsString() @MaxLength(20000)
  texto?: string;

  @Texto() @IsOptional() @MaxLength(500)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'O link deve começar com http:// ou https://' })
  link?: string;
}
