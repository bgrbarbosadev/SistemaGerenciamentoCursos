import { Injectable } from '@nestjs/common';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { PessoaService } from '../pessoa/pessoa.service';
import type { SalvarAlunoDto } from './dtos/salvar-aluno.dto';

@Injectable()
export class AlunoService {
  constructor(private readonly pessoas: PessoaService) {}

  listar() {
    return this.pessoas.listar('aluno');
  }

  buscar(id: string) {
    return this.pessoas.buscar(id, 'aluno');
  }

  cadastrar(dto: SalvarAlunoDto, autor: UsuarioAutenticado) {
    return this.pessoas.cadastrar('aluno', dto, autor);
  }

  alterar(id: string, dto: SalvarAlunoDto, autor: UsuarioAutenticado) {
    return this.pessoas.alterar('aluno', id, dto, autor);
  }

  alterarSituacao(id: string, ativo: boolean, autor: UsuarioAutenticado) {
    return this.pessoas.alterarSituacao('aluno', id, ativo, autor);
  }

  excluir(id: string, autor: UsuarioAutenticado) {
    return this.pessoas.excluir('aluno', id, autor);
  }
}
