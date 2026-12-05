import { ArrayUnique, IsArray, IsBoolean, IsInt, IsOptional, IsString, IsUUID, Length, Max, MaxLength, Min } from 'class-validator';
import { Texto } from '../../../commons/validadores/transformar';

export class SalvarCursoDto {
  @Texto() @IsString({ message: 'Informe o nome do curso' }) @Length(3, 120, { message: 'Informe o nome do curso' })
  nome: string;

  @Texto() @IsOptional() @IsString() @MaxLength(2000)
  descricao?: string;

  @IsInt({ message: 'A frequência mínima deve ser um número inteiro' })
  @Min(0, { message: 'A frequência mínima vai de 0 a 100' })
  @Max(100, { message: 'A frequência mínima vai de 0 a 100' })
  frequenciaMinima: number;

  @IsBoolean()
  ativo: boolean;

  @IsArray() @ArrayUnique() @IsUUID(undefined, { each: true })
  preRequisitoIds: string[];
}
