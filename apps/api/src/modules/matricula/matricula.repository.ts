import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Matricula, SituacaoMatricula } from './matricula.entity';

const incluir = { pessoa: { include: { usuario: true } } } satisfies Prisma.MatriculaInclude;
type Registro = Prisma.MatriculaGetPayload<{ include: typeof incluir }>;

const montar = ({ pessoa, ...m }: Registro): Matricula => ({
  ...m,
  alunoNome: pessoa.nomeCompleto,
  alunoEmail: pessoa.email,
  alunoTelefone: pessoa.telefone,
  alunoWhatsapp: pessoa.telefoneWhatsapp,
  acessoPendente: !pessoa.usuario?.senhaHash,
});

@Injectable()
export class MatriculaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async daTurma(turmaId: string): Promise<Matricula[]> {
    const registros = await this.prisma.matricula.findMany({
      where: { turmaId },
      include: incluir,
      orderBy: { pessoa: { nomeCompleto: 'asc' } },
    });
    return registros.map(montar);
  }

  async porId(id: string): Promise<Matricula | null> {
    const registro = await this.prisma.matricula.findUnique({ where: { id }, include: incluir });
    return registro && montar(registro);
  }

  existente(turmaId: string, pessoaId: string) {
    return this.prisma.matricula.findUnique({ where: { turmaId_pessoaId: { turmaId, pessoaId } } });
  }

  async cursosConcluidos(pessoaId: string): Promise<string[]> {
    const registros = await this.prisma.matricula.findMany({
      where: { pessoaId, situacao: 'CONCLUIDO' },
      select: { turma: { select: { cursoId: true } } },
    });
    return registros.map((r) => r.turma.cursoId);
  }

  /** Turmas em que o aluno tem acesso (a desistência retira). */
  async turmasDoAluno(pessoaId: string): Promise<string[]> {
    const registros = await this.prisma.matricula.findMany({
      where: { pessoaId, situacao: { not: 'DESISTENTE' } },
      select: { turmaId: true },
    });
    return registros.map((r) => r.turmaId);
  }

  criar(turmaId: string, pessoaId: string, autorId: string, acao: string): Promise<Matricula> {
    return this.prisma.$transaction(async (tx) => {
      const registro = await tx.matricula.create({ data: { turmaId, pessoaId }, include: incluir });
      await auditar(tx, autorId, acao, 'Matricula', registro.id);
      return montar(registro);
    });
  }

  alterarSituacao(id: string, situacao: SituacaoMatricula, autorId: string, acao = `SITUACAO_${situacao}`): Promise<Matricula> {
    return this.prisma.$transaction(async (tx) => {
      const registro = await tx.matricula.update({ where: { id }, data: { situacao }, include: incluir });
      await auditar(tx, autorId, acao, 'Matricula', id);
      return montar(registro);
    });
  }
}
