import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { CursoService } from '../curso/curso.service';
import { ProfessorService } from '../professor/professor.service';
import type { SalvarTurmaDto } from './dtos/salvar-turma.dto';
import type { Turma } from './turma.entity';
import { TurmaRepository } from './turma.repository';

@Injectable()
export class TurmaService {
  constructor(
    private readonly repository: TurmaRepository,
    private readonly cursos: CursoService,
    private readonly professores: ProfessorService,
  ) {}

  listar(): Promise<Turma[]> {
    return this.repository.listar();
  }

  async buscar(id: string): Promise<Turma> {
    const turma = await this.repository.porId(id);
    if (!turma) throw new NotFoundException('Turma não encontrada');
    return turma;
  }

  async salvar(id: string | null, dto: SalvarTurmaDto, autor: UsuarioAutenticado): Promise<Turma> {
    const atual = id ? await this.buscar(id) : null;
    if (atual?.situacao === 'ENCERRADA') throw new BadRequestException('Uma turma encerrada não pode ser alterada');
    if (atual && atual.cursoId !== dto.cursoId) throw new BadRequestException('O curso de uma turma não pode ser trocado');
    const curso = await this.cursos.buscar(dto.cursoId);
    if (!atual && !curso.ativo) throw new BadRequestException('O curso está inativo');
    const professor = await this.professores.buscar(dto.professorId);
    if (!professor.ativo) throw new BadRequestException('O professor está inativo');
    const repetida = await this.repository.repetida(dto);
    if (repetida && repetida.id !== id) throw new ConflictException('Este curso já tem uma turma neste semestre');
    return this.repository.salvar(id, dto, autor.id);
  }

  /** Só a turma criada por engano, ainda sem nada dentro, pode ser excluída. */
  async excluir(id: string, autor: UsuarioAutenticado): Promise<void> {
    await this.buscar(id);
    if (await this.repository.historico(id)) {
      throw new ConflictException('Esta turma tem alunos, aulas, conteúdo ou recados e não pode ser excluída.');
    }
    await this.repository.excluir(id, autor.id);
  }
}
