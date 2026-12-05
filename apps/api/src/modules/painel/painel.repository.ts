import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../commons/database/prisma.service';

@Injectable()
export class PainelRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cursos com as turmas, as matrículas não desistentes e as contagens de aulas e presenças.
   * Sem período, os cursos ativos; com período, os que tiveram aulas nele (mesmo inativados depois).
   */
  cursos(periodo?: Prisma.DateTimeFilter<'Aula'>) {
    const aulas: Prisma.AulaWhereInput = periodo ? { data: periodo } : {};
    const comAulas: Prisma.TurmaWhereInput = periodo ? { aulas: { some: aulas } } : {};
    return this.prisma.curso.findMany({
      where: periodo ? { turmas: { some: comAulas } } : { ativo: true },
      orderBy: { nome: 'asc' },
      select: {
        id: true,
        nome: true,
        frequenciaMinima: true,
        turmas: {
          where: comAulas,
          select: {
            situacao: true,
            _count: { select: { aulas: { where: aulas } } },
            matriculas: {
              where: { situacao: { not: 'DESISTENTE' } },
              select: { pessoaId: true, situacao: true, _count: { select: { presencas: { where: { presente: true, aula: aulas } } } } },
            },
          },
        },
      },
    });
  }
}
