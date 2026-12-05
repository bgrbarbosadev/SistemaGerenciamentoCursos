import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class EntrarDto {
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;

  @IsString()
  @MinLength(1, { message: 'Informe a senha' })
  @MaxLength(128)
  senha: string;
}
