import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../commons/database/prisma.service';

// O certificado não tem tabela: é montado a partir das matrículas concluídas em turmas encerradas.
const liberado = { situacao: 'CONCLUIDO', turma: { situacao: 'ENCERRADA' } } satisfies Prisma.MatriculaWhereInput;
const incluir = { pessoa: true, turma: { include: { curso: true } } } satisfies Prisma.MatriculaInclude;

export type MatriculaConcluida = Prisma.MatriculaGetPayload<{ include: typeof incluir }>;

@Injectable()
export class CertificadoRepository {
  constructor(private readonly prisma: PrismaService) {}

  liberados(filtro: { id?: string; pessoaId?: string; turmaId?: string }): Promise<MatriculaConcluida[]> {
    return this.prisma.matricula.findMany({
      where: { ...liberado, ...filtro },
      include: incluir,
      orderBy: [{ pessoa: { nomeCompleto: 'asc' } }, { data: 'desc' }],
    });
  }
}
