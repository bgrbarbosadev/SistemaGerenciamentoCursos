import { Transform } from 'class-transformer';

/** Remove espaços das pontas; texto vazio vira "não informado". */
export const Texto = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value));
