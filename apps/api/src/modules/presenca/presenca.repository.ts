import { Injectable } from '@nestjs/common';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Aula } from './presenca.entity';

@Injectable()
export class PresencaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async aulas(turmaId: string): Promise<Aula[]> {
    const registros = await this.prisma.aula.findMany({
      where: { turmaId },
      include: { presencas: { where: { presente: true } } },
      orderBy: { data: 'asc' },
    });
    return registros.map(({ presencas, ...aula }) => ({ ...aula, presentes: presencas.map((p) => p.matriculaId) }));
  }

  /** Grava a chamada do dia. Quem está em `chamados` e não em `presentes` fica com falta. */
  salvar(turmaId: string, data: Date, chamados: string[], presentes: Set<string>, autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      const aula = await tx.aula.upsert({ where: { turmaId_data: { turmaId, data } }, create: { turmaId, data }, update: {} });
      for (const matriculaId of chamados) {
        const presente = presentes.has(matriculaId);
        await tx.presenca.upsert({
          where: { aulaId_matriculaId: { aulaId: aula.id, matriculaId } },
          create: { aulaId: aula.id, matriculaId, presente },
          update: { presente },
        });
      }
      await auditar(tx, autorId, 'REGISTRAR_PRESENCA', 'Aula', aula.id);
    });
  }

  excluir(turmaId: string, data: Date, autorId: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const aula = await tx.aula.findUnique({ where: { turmaId_data: { turmaId, data } } });
      if (!aula) return false;
      await tx.aula.delete({ where: { id: aula.id } });
      await auditar(tx, autorId, 'EXCLUIR', 'Aula', aula.id);
      return true;
    });
  }

  encerrar(turmaId: string, dataConclusao: Date, concluintes: string[], autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.turma.update({ where: { id: turmaId }, data: { situacao: 'ENCERRADA', dataConclusao } });
      await tx.matricula.updateMany({ where: { turmaId, id: { in: concluintes } }, data: { situacao: 'CONCLUIDO' } });
      await auditar(tx, autorId, 'ENCERRAR', 'Turma', turmaId);
    });
  }

  reclassificar(turmaId: string, concluintes: string[], autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.matricula.updateMany({ where: { turmaId, id: { in: concluintes } }, data: { situacao: 'CONCLUIDO' } });
      await tx.matricula.updateMany({ where: { turmaId, id: { notIn: concluintes }, situacao: 'CONCLUIDO' }, data: { situacao: 'CURSANDO' } });
      await auditar(tx, autorId, 'REAPURAR', 'Turma', turmaId);
    });
  }

  reabrir(turmaId: string, autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.turma.update({ where: { id: turmaId }, data: { situacao: 'ABERTA', dataConclusao: null } });
      await tx.matricula.updateMany({ where: { turmaId, situacao: 'CONCLUIDO' }, data: { situacao: 'CURSANDO' } });
      await auditar(tx, autorId, 'REABRIR', 'Turma', turmaId);
    });
  }
}
