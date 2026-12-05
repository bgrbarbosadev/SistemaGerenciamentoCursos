import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AuthService } from '../../security/auth.service';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { AlunoService } from '../aluno/aluno.service';
import { CursoService } from '../curso/curso.service';
import { nomeDaTurma, Turma } from '../turma/turma.entity';
import { TurmaService } from '../turma/turma.service';
import type { MatriculaCriadaDto } from './dtos/matricula-resposta.dto';
import type { MatricularDto } from './dtos/matricular.dto';
import type { Matricula, SituacaoMatricula } from './matricula.entity';
import { MatriculaRepository } from './matricula.repository';

@Injectable()
export class MatriculaService {
  private readonly logger = new Logger(MatriculaService.name);

  constructor(
    private readonly repository: MatriculaRepository,
    private readonly turmas: TurmaService,
    private readonly alunos: AlunoService,
    private readonly cursos: CursoService,
    private readonly auth: AuthService,
  ) {}

  async daTurma(turmaId: string): Promise<Matricula[]> {
    await this.turmas.buscar(turmaId);
    return this.repository.daTurma(turmaId);
  }

  async matricular(dto: MatricularDto, autor: UsuarioAutenticado, avisar = true): Promise<MatriculaCriadaDto> {
    const turma = await this.turmaAberta(dto.turmaId);
    const aluno = await this.alunos.buscar(dto.pessoaId);
    if (!aluno.ativo) throw new BadRequestException('O aluno está inativo');
    if (turma.professorId === aluno.id) throw new BadRequestException('O professor da turma não pode ser matriculado nela');
    // Matrícula cancelada pode ser refeita: o mesmo registro volta a valer.
    const anterior = await this.repository.existente(turma.id, aluno.id);
    if (anterior && anterior.situacao !== 'DESISTENTE') {
      throw new ConflictException('Este aluno já está matriculado nesta turma');
    }

    const pendentes = await this.preRequisitosPendentes(turma.cursoId, aluno.id);
    if (pendentes.length && !dto.ignorarPreRequisito) {
      throw new ConflictException({
        message: `${aluno.nomeCompleto} não concluiu o pré-requisito: ${pendentes.join(', ')}.`,
        codigo: 'PRE_REQUISITO',
      });
    }

    const acao = pendentes.length ? 'MATRICULAR_SEM_PRE_REQUISITO' : 'MATRICULAR';
    const matricula = anterior
      ? await this.repository.alterarSituacao(anterior.id, 'CURSANDO', autor.id, acao)
      : await this.repository.criar(turma.id, aluno.id, autor.id, acao);
    return { ...matricula, emailEnviado: avisar && (await this.avisar(matricula, turma)) };
  }

  async alterarSituacao(id: string, situacao: SituacaoMatricula, autor: UsuarioAutenticado): Promise<Matricula> {
    const matricula = await this.repository.porId(id);
    if (!matricula) throw new NotFoundException('Matrícula não encontrada');
    await this.turmaAberta(matricula.turmaId);
    return this.repository.alterarSituacao(id, situacao, autor.id);
  }

  private async turmaAberta(id: string): Promise<Turma> {
    const turma = await this.turmas.buscar(id);
    if (turma.situacao !== 'ABERTA') throw new BadRequestException('A turma está encerrada');
    return turma;
  }

  private async preRequisitosPendentes(cursoId: string, pessoaId: string): Promise<string[]> {
    const { preRequisitoIds } = await this.cursos.buscar(cursoId);
    if (!preRequisitoIds.length) return [];
    const concluidos = new Set(await this.repository.cursosConcluidos(pessoaId));
    const cursos = await this.cursos.listar();
    return cursos.filter((c) => preRequisitoIds.includes(c.id) && !concluidos.has(c.id)).map((c) => c.nome);
  }

  /** Uma falha no e-mail não desfaz a matrícula; a secretaria é avisada e pode reenviar. */
  private async avisar(matricula: Matricula, turma: Turma): Promise<boolean> {
    try {
      await this.auth.avisarComAcesso(
        matricula.alunoEmail,
        `Matrícula: ${turma.cursoNome}`,
        `Sua matrícula no curso ${turma.cursoNome}, turma ${nomeDaTurma(turma)}, foi realizada.`,
      );
      return true;
    } catch (erro) {
      this.logger.error('Falha ao enviar e-mail de matrícula', erro instanceof Error ? erro.stack : String(erro));
      return false;
    }
  }
}
