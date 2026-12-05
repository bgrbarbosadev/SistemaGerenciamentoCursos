import type { Recado } from '../recado.entity';

/** O aluno recebe só o recado; a situação dos envios é informação de quem administra a turma. */
export function responderRecado({ envios, ...recado }: Recado, gestor: boolean) {
  const contar = (situacao: string) => envios.filter((e) => e.situacao === situacao).length;
  return {
    ...recado,
    ...(gestor && { emails: { total: envios.length, enviados: contar('ENVIADO'), pendentes: envios.length - contar('ENVIADO') } }),
  };
}

export type RecadoRespostaDto = ReturnType<typeof responderRecado>;
