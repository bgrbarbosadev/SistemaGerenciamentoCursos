import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Pessoa } from './pessoa.entity';

export type DadosPessoa = Omit<Pessoa, 'id' | 'ativo' | 'ehAluno' | 'ehProfessor'> &
  Partial<Pick<Pessoa, 'ehAluno' | 'ehProfessor'>>;

@Injectable()
export class PessoaRepository {
  constructor(private readonly prisma: PrismaService) {}

  listar(filtro: Prisma.PessoaWhereInput): Promise<Pessoa[]> {
    return this.prisma.pessoa.findMany({ where: filtro, orderBy: { nomeCompleto: 'asc' } });
  }

  porId(id: string): Promise<Pessoa | null> {
    return this.prisma.pessoa.findUnique({ where: { id } });
  }

  porEmail(email: string): Promise<Pessoa | null> {
    return this.prisma.pessoa.findUnique({ where: { email } });
  }

  criar(dados: DadosPessoa, autorId: string): Promise<Pessoa> {
    return this.prisma.$transaction(async (tx) => {
      const pessoa = await tx.pessoa.create({ data: { ...dados, usuario: { create: { email: dados.email } } } });
      await auditar(tx, autorId, 'CRIAR', 'Pessoa', pessoa.id);
      return pessoa;
    });
  }

  /** Mantém o login igual ao e-mail; se o e-mail mudar, links e sessões anteriores deixam de valer. */
  atualizar(id: string, dados: Partial<DadosPessoa> & { ativo?: boolean }, autorId: string, acao = 'ALTERAR'): Promise<Pessoa> {
    return this.prisma.$transaction(async (tx) => {
      const usuario = await tx.usuario.findUnique({ where: { pessoaId: id } });
      const pessoa = await tx.pessoa.update({ where: { id }, data: dados });
      if (!usuario) {
        await tx.usuario.create({ data: { pessoaId: id, email: pessoa.email } });
      } else if (usuario.email !== pessoa.email) {
        await tx.tokenAcesso.deleteMany({ where: { usuarioId: usuario.id } });
        await tx.usuario.update({ where: { id: usuario.id }, data: { email: pessoa.email, versaoSessao: { increment: 1 } } });
      }
      await auditar(tx, autorId, acao, 'Pessoa', id);
      return pessoa;
    });
  }

  /** Registros que impedem a exclusão definitiva, além das matrículas ou turmas do próprio papel. */
  async vinculos(pessoaId: string) {
    const [matriculas, turmas, usuario] = await Promise.all([
      this.prisma.matricula.count({ where: { pessoaId } }),
      this.prisma.turma.count({ where: { professorId: pessoaId } }),
      this.prisma.usuario.findUnique({ where: { pessoaId }, include: { _count: { select: { recados: true, alteracoes: true } } } }),
    ]);
    return {
      matriculas,
      turmas,
      secretaria: !!usuario?.ehSecretaria,
      atividades: (usuario?._count.recados ?? 0) + (usuario?._count.alteracoes ?? 0),
    };
  }

  /** Apaga a pessoa e o login (os links de acesso são apagados junto). */
  excluir(id: string, autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.usuario.deleteMany({ where: { pessoaId: id } });
      await tx.pessoa.delete({ where: { id } });
      await auditar(tx, autorId, 'EXCLUIR', 'Pessoa', id);
    });
  }

  contarTurmasAbertas(professorId: string) {
    return this.prisma.turma.count({ where: { professorId, situacao: 'ABERTA' } });
  }
}
