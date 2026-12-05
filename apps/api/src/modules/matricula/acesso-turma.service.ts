import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import type { Turma } from '../turma/turma.entity';
import { TurmaService } from '../turma/turma.service';
import { MatriculaRepository } from './matricula.repository';

export interface Acesso {
  turma: Turma;
  /** Secretaria ou professor da turma. */
  gestor: boolean;
}

/** Regra única de quem enxerga e quem administra uma turma (RA01 e RA02). */
@Injectable()
export class AcessoTurmaService {
  constructor(
    private readonly turmas: TurmaService,
    private readonly matriculas: MatriculaRepository,
  ) {}

  async consultar(turmaId: string, usuario: UsuarioAutenticado): Promise<Acesso> {
    const turma = await this.turmas.buscar(turmaId);
    if (usuario.perfis.includes('SECRETARIA') || turma.professorId === usuario.pessoaId) return { turma, gestor: true };
    const matricula = await this.matriculas.existente(turmaId, usuario.pessoaId);
    // Mesma resposta de turma inexistente, para não revelar o que há no sistema.
    if (!matricula || matricula.situacao === 'DESISTENTE') throw new NotFoundException('Turma não encontrada');
    return { turma, gestor: false };
  }

  async administrar(turmaId: string, usuario: UsuarioAutenticado): Promise<Turma> {
    const { turma, gestor } = await this.consultar(turmaId, usuario);
    if (!gestor) throw new ForbiddenException('Apenas o professor da turma ou a secretaria podem fazer isso');
    return turma;
  }

  todas(): Promise<Turma[]> {
    return this.turmas.listar();
  }

  async minhasTurmas(usuario: UsuarioAutenticado) {
    const todas = await this.turmas.listar();
    const matriculado = new Set(await this.matriculas.turmasDoAluno(usuario.pessoaId));
    return {
      lecionando: todas.filter((t) => t.professorId === usuario.pessoaId),
      cursando: todas.filter((t) => matriculado.has(t.id)),
    };
  }
}
