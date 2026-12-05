import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Curso } from './curso.entity';

const incluir = { preRequisitos: true } satisfies Prisma.CursoInclude;
type Registro = Prisma.CursoGetPayload<{ include: typeof incluir }>;

const montar = ({ preRequisitos, ...curso }: Registro): Curso => ({
  ...curso,
  preRequisitoIds: preRequisitos.map((p) => p.exigidoId),
});

@Injectable()
export class CursoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listar(): Promise<Curso[]> {
    return (await this.prisma.curso.findMany({ include: incluir, orderBy: { nome: 'asc' } })).map(montar);
  }

  async porId(id: string): Promise<Curso | null> {
    const registro = await this.prisma.curso.findUnique({ where: { id }, include: incluir });
    return registro && montar(registro);
  }

  /** Turmas do curso e cursos que o exigem como pré-requisito. */
  async vinculos(id: string) {
    const [turmas, exigido] = await Promise.all([
      this.prisma.turma.count({ where: { cursoId: id } }),
      this.prisma.preRequisito.count({ where: { exigidoId: id } }),
    ]);
    return { turmas, exigido };
  }

  excluir(id: string, autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.curso.delete({ where: { id } });
      await auditar(tx, autorId, 'EXCLUIR', 'Curso', id);
    });
  }

  ligacoes() {
    return this.prisma.preRequisito.findMany();
  }

  salvar(id: string | null, { preRequisitoIds, ...dados }: Omit<Curso, 'id'>, autorId: string): Promise<Curso> {
    return this.prisma.$transaction(async (tx) => {
      const curso = id ? await tx.curso.update({ where: { id }, data: dados }) : await tx.curso.create({ data: dados });
      await tx.preRequisito.deleteMany({ where: { cursoId: curso.id } });
      for (const exigidoId of preRequisitoIds) {
        await tx.preRequisito.create({ data: { cursoId: curso.id, exigidoId } });
      }
      await auditar(tx, autorId, id ? 'ALTERAR' : 'CRIAR', 'Curso', curso.id);
      return { ...curso, preRequisitoIds };
    });
  }
}
