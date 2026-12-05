import type { Prisma } from '@prisma/client';

/** Registro de quem alterou o quê (LGPD). Chamar dentro da mesma transação da alteração. */
export function auditar(tx: Prisma.TransactionClient, usuarioId: string, acao: string, entidade: string, registroId: string) {
  return tx.registroAlteracao.create({ data: { usuarioId, acao, entidade, registroId } });
}
