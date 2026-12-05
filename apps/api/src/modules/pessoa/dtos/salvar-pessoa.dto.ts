import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsISO8601, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { Texto } from '../../../commons/validadores/transformar';

export class SalvarPessoaDto {
  @Texto() @IsString({ message: 'Informe o nome completo' }) @Length(3, 150, { message: 'Informe o nome completo' })
  nomeCompleto: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Informe um e-mail válido' })
  email: string;

  @Texto() @IsString({ message: 'Informe o telefone' }) @Length(8, 30, { message: 'Informe o telefone com DDD' })
  telefone: string;

  @IsBoolean()
  telefoneWhatsapp: boolean;

  @Texto() @IsString({ message: 'Informe o logradouro' }) @MaxLength(150)
  logradouro: string;

  @Texto() @IsString({ message: 'Informe o número' }) @MaxLength(20)
  numero: string;

  @Texto() @IsOptional() @IsString() @MaxLength(80)
  complemento?: string;

  @Texto() @IsString({ message: 'Informe o bairro' }) @MaxLength(80)
  bairro: string;

  @Texto() @IsString({ message: 'Informe a cidade' }) @MaxLength(80)
  cidade: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @Matches(/^[A-Z]{2}$/, { message: 'UF deve ter 2 letras' })
  uf: string;

  @Texto() @Matches(/^\d{5}-?\d{3}$/, { message: 'CEP deve ter 8 dígitos' })
  cep: string;

  @Texto() @IsOptional() @IsString() @MaxLength(120)
  ministerio?: string;

  @Texto() @IsOptional() @IsISO8601({ strict: true }, { message: 'Data de nascimento inválida' }) @Matches(/^\d{4}-\d{2}-\d{2}$/)
  dataNascimento?: string;

  @Texto() @IsOptional() @IsString() @MaxLength(150)
  responsavelNome?: string;

  @Texto() @IsOptional() @IsString() @MaxLength(150)
  responsavelContato?: string;

  @IsOptional() @IsBoolean()
  consentimento?: boolean;

  /** Confirma o reaproveitamento de um cadastro já existente com o mesmo e-mail. */
  @IsOptional() @IsBoolean()
  vincularExistente?: boolean;
}
