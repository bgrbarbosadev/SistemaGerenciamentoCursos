import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { maiusculas, maiusculasOuNulo } from '../../commons/validadores/texto';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import type { Curso } from './curso.entity';
import { CursoRepository } from './curso.repository';
import type { SalvarCursoDto } from './dtos/salvar-curso.dto';
import { criaCiclo } from './pre-requisitos';

@Injectable()
export class CursoService {
  constructor(private readonly repository: CursoRepository) {}

  listar(): Promise<Curso[]> {
    return this.repository.listar();
  }

  async buscar(id: string): Promise<Curso> {
    const curso = await this.repository.porId(id);
    if (!curso) throw new NotFoundException('Curso não encontrado');
    return curso;
  }

  async salvar(id: string | null, dto: SalvarCursoDto, autor: UsuarioAutenticado): Promise<Curso> {
    if (id) await this.buscar(id);
    const cursos = await this.repository.listar();
    const nome = dto.nome.toLocaleLowerCase('pt-BR');
    if (cursos.some((c) => c.id !== id && c.nome.toLocaleLowerCase('pt-BR') === nome)) {
      throw new ConflictException('Já existe um curso com este nome');
    }
    if (dto.preRequisitoIds.some((exigido) => !cursos.some((c) => c.id === exigido))) {
      throw new BadRequestException('Pré-requisito inexistente');
    }
    if (id && criaCiclo(id, dto.preRequisitoIds, await this.repository.ligacoes())) {
      throw new BadRequestException('Os pré-requisitos fariam o curso depender dele mesmo');
    }
    const { descricao, ...dados } = dto;
    return this.repository.salvar(id, { ...dados, nome: maiusculas(dados.nome), descricao: maiusculasOuNulo(descricao) }, autor.id);
  }

  /** Só sai quem nunca teve turma; os demais podem ser inativados. */
  async excluir(id: string, autor: UsuarioAutenticado): Promise<void> {
    await this.buscar(id);
    const { turmas, exigido } = await this.repository.vinculos(id);
    if (turmas) throw new ConflictException('Este curso tem turmas e não pode ser excluído. Abra "Editar" e inative o curso.');
    if (exigido) throw new ConflictException('Este curso é pré-requisito de outro. Retire-o dos pré-requisitos antes de excluir.');
    await this.repository.excluir(id, autor.id);
  }
}
