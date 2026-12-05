import { Injectable } from '@nestjs/common';
import { FinalidadeToken, Prisma } from '@prisma/client';
import { PrismaService } from '../commons/database/prisma.service';

const comPessoa = { pessoa: true } satisfies Prisma.UsuarioInclude;
export type UsuarioComPessoa = Prisma.UsuarioGetPayload<{ include: typeof comPessoa }>;

@Injectable()
export class UsuarioRepository {
  constructor(private readonly prisma: PrismaService) {}

  porEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email }, include: comPessoa });
  }

  porId(id: string) {
    return this.prisma.usuario.findUnique({ where: { id }, include: comPessoa });
  }

  /** Invalida os links anteriores e grava o novo. */
  async substituirToken(usuarioId: string, codigoHash: string, finalidade: FinalidadeToken, expiraEm: Date) {
    await this.prisma.$transaction([
      this.prisma.tokenAcesso.deleteMany({ where: { usuarioId } }),
      this.prisma.tokenAcesso.create({ data: { usuarioId, codigoHash, finalidade, expiraEm } }),
    ]);
  }

  /** Consome o link uma única vez e troca a senha. Devolve false se o link não vale mais. */
  definirSenhaComToken(codigoHash: string, senhaHash: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const agora = new Date();
      const consumido = await tx.tokenAcesso.updateMany({
        where: { codigoHash, usadoEm: null, expiraEm: { gt: agora }, usuario: { pessoa: { ativo: true } } },
        data: { usadoEm: agora },
      });
      if (consumido.count !== 1) return false;
      const token = await tx.tokenAcesso.findUniqueOrThrow({ where: { codigoHash } });
      await tx.usuario.update({
        where: { id: token.usuarioId },
        data: { senhaHash, trocarSenha: false, versaoSessao: { increment: 1 } },
      });
      return true;
    });
  }

  /** Grava a senha escolhida no lugar da provisória, encerrando as sessões e links anteriores. */
  trocarSenha(id: string, senhaHash: string) {
    return this.prisma.usuario.update({
      where: { id },
      data: { senhaHash, trocarSenha: false, versaoSessao: { increment: 1 }, tokens: { deleteMany: {} } },
      include: comPessoa,
    });
  }
}
