import { IsEmail } from 'class-validator';

export class RecuperarAcessoDto {
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;
}
