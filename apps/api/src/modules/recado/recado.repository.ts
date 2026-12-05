import { Injectable } from '@nestjs/common';
import type { Prisma, SituacaoEnvio } from '@prisma/client';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Recado } from './recado.entity';

const incluir = { autor: { include: { pessoa: true } }, envios: true } satisfies Prisma.RecadoInclude;
type Registro = Prisma.RecadoGetPayload<{ include: typeof incluir }>;

const montar = ({ autor, autorId: _, ...recado }: Registro): Recado => ({ ...recado, autorNome: autor.pessoa.nomeCompleto });

@Injectable()
export class RecadoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async das(turmaIds: string[], limite?: number): Promise<Recado[]> {
    const registros = await this.prisma.recado.findMany({
      where: { turmaId: { in: turmaIds } },
      include: incluir,
      orderBy: { data: 'desc' },
      take: limite,
    });
    return registros.map(montar);
  }

  async porId(id: string): Promise<Recado | null> {
    const registro = await this.prisma.recado.findUnique({ where: { id }, include: incluir });
    return registro && montar(registro);
  }

  criar(turmaId: string, titulo: string, mensagem: string, destinatarios: string[], autorId: string): Promise<Recado> {
    return this.prisma.$transaction(async (tx) => {
      const registro = await tx.recado.create({
        data: { turmaId, titulo, mensagem, autorId, envios: { create: destinatarios.map((matriculaId) => ({ matriculaId })) } },
        include: incluir,
      });
      await auditar(tx, autorId, 'CRIAR', 'Recado', registro.id);
      return montar(registro);
    });
  }

  async marcarEnvio(recadoId: string, matriculaId: string, situacao: SituacaoEnvio): Promise<void> {
    await this.prisma.envioEmail.update({
      where: { recadoId_matriculaId: { recadoId, matriculaId } },
      data: { situacao, data: new Date() },
    });
  }

  excluir(id: string, autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.recado.delete({ where: { id } });
      await auditar(tx, autorId, 'EXCLUIR', 'Recado', id);
    });
  }
}
