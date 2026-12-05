import { IsString, MaxLength, MinLength } from 'class-validator';

export class TrocarSenhaDto {
  @IsString()
  @MinLength(8, { message: 'A senha precisa de ao menos 8 caracteres' })
  @MaxLength(128)
  senha: string;
}
