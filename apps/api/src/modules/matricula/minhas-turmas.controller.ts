import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { responderTurma } from '../turma/dtos/turma-resposta.dto';
import { AcessoTurmaService } from './acesso-turma.service';
import { MatriculaService } from './matricula.service';

/** Área do professor e do aluno. O acesso é verificado turma a turma. */
@Controller('minhas-turmas')
export class MinhasTurmasController {
  constructor(
    private readonly acesso: AcessoTurmaService,
    private readonly matriculas: MatriculaService,
  ) {}

  @Get()
  async listar(@UsuarioAtual() usuario: UsuarioAutenticado) {
    const { lecionando, cursando } = await this.acesso.minhasTurmas(usuario);
    return { lecionando: lecionando.map(responderTurma), cursando: cursando.map(responderTurma) };
  }

  @Get(':id')
  async abrir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    const { turma, gestor } = await this.acesso.consultar(id, usuario);
    return { ...responderTurma(turma), gestor };
  }

  /** Contatos dos alunos, visíveis ao professor da turma (RA06). */
  @Get(':id/alunos')
  async alunos(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    await this.acesso.administrar(id, usuario);
    return (await this.matriculas.daTurma(id)).map((m) => ({
      id: m.id, nome: m.alunoNome, email: m.alunoEmail, telefone: m.alunoTelefone,
      whatsapp: m.alunoWhatsapp, situacao: m.situacao,
    }));
  }
}
