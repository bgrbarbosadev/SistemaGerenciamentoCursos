import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class SalvarPresencaDto {
  @IsArray() @ArrayUnique() @IsUUID(undefined, { each: true })
  presentes: string[];
}
