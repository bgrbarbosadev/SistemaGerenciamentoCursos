import { IsBoolean, IsString, Length } from 'class-validator';
import { Texto } from '../../../commons/validadores/transformar';

export class SalvarRecadoDto {
  @Texto() @IsString({ message: 'Informe o assunto' }) @Length(2, 120, { message: 'O assunto tem de 2 a 120 caracteres' })
  titulo: string;

  @Texto() @IsString({ message: 'Escreva a mensagem' }) @Length(2, 3000, { message: 'A mensagem tem de 2 a 3000 caracteres' })
  mensagem: string;

  @IsBoolean()
  enviarEmail: boolean;
}
