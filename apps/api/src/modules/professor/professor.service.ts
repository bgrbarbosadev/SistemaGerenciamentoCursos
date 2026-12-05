import { Injectable } from '@nestjs/common';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { PessoaService } from '../pessoa/pessoa.service';
import type { SalvarProfessorDto } from './dtos/salvar-professor.dto';

@Injectable()
export class ProfessorService {
  constructor(private readonly pessoas: PessoaService) {}

  listar() {
    return this.pessoas.listar('professor');
  }

  buscar(id: string) {
    return this.pessoas.buscar(id, 'professor');
  }

  cadastrar(dto: SalvarProfessorDto, autor: UsuarioAutenticado) {
    return this.pessoas.cadastrar('professor', dto, autor);
  }

  alterar(id: string, dto: SalvarProfessorDto, autor: UsuarioAutenticado) {
    return this.pessoas.alterar('professor', id, dto, autor);
  }

  alterarSituacao(id: string, ativo: boolean, autor: UsuarioAutenticado) {
    return this.pessoas.alterarSituacao('professor', id, ativo, autor);
  }

  excluir(id: string, autor: UsuarioAutenticado) {
    return this.pessoas.excluir('professor', id, autor);
  }
}
