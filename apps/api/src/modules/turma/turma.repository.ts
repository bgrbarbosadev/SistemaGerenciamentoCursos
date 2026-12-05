import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Turma } from './turma.entity';

const incluir = { curso: true, professor: true } satisfies Prisma.TurmaInclude;
type Registro = Prisma.TurmaGetPayload<{ include: typeof incluir }>;

const montar = ({ curso, professor, ...turma }: Registro): Turma => ({
  ...turma,
  cursoNome: curso.nome,
  professorNome: professor.nomeCompleto,
});

export type DadosTurma = Pick<Turma, 'cursoId' | 'professorId' | 'semestre' | 'ano'>;

@Injectable()
export class TurmaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listar(): Promise<Turma[]> {
    const registros = await this.prisma.turma.findMany({
      include: incluir,
      orderBy: [{ ano: 'desc' }, { semestre: 'desc' }, { curso: { nome: 'asc' } }],
    });
    return registros.map(montar);
  }

  async porId(id: string): Promise<Turma | null> {
    const registro = await this.prisma.turma.findUnique({ where: { id }, include: incluir });
    return registro && montar(registro);
  }

  repetida({ cursoId, ano, semestre }: DadosTurma) {
    return this.prisma.turma.findUnique({ where: { cursoId_ano_semestre: { cursoId, ano, semestre } } });
  }

  /** Quantos registros a turma já acumulou. */
  async historico(id: string): Promise<number> {
    const onde = { where: { turmaId: id } };
    const totais = await Promise.all([
      this.prisma.matricula.count(onde),
      this.prisma.aula.count(onde),
      this.prisma.conteudo.count(onde),
      this.prisma.recado.count(onde),
    ]);
    return totais.reduce((soma, n) => soma + n, 0);
  }

  excluir(id: string, autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.turma.delete({ where: { id } });
      await auditar(tx, autorId, 'EXCLUIR', 'Turma', id);
    });
  }

  salvar(id: string | null, dados: DadosTurma, autorId: string): Promise<Turma> {
    return this.prisma.$transaction(async (tx) => {
      const turma = id
        ? await tx.turma.update({ where: { id }, data: dados, include: incluir })
        : await tx.turma.create({ data: dados, include: incluir });
      await auditar(tx, autorId, id ? 'ALTERAR' : 'CRIAR', 'Turma', turma.id);
      return montar(turma);
    });
  }
}
