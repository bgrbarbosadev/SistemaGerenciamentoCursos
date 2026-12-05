import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { AlterarSituacaoDto } from '../pessoa/dtos/alterar-situacao.dto';
import { AlunoService } from './aluno.service';
import { responderAluno } from './dtos/aluno-resposta.dto';
import { SalvarAlunoDto } from './dtos/salvar-aluno.dto';

@Perfis('SECRETARIA')
@Controller('alunos')
export class AlunoController {
  constructor(private readonly service: AlunoService) {}

  @Get()
  async listar() {
    return (await this.service.listar()).map(responderAluno);
  }

  @Get(':id')
  async buscar(@Param('id', ParseUUIDPipe) id: string) {
    return responderAluno(await this.service.buscar(id));
  }

  @Post()
  async cadastrar(@Body() dto: SalvarAlunoDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderAluno(await this.service.cadastrar(dto, autor));
  }

  @Put(':id')
  async alterar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarAlunoDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderAluno(await this.service.alterar(id, dto, autor));
  }

  @Patch(':id/situacao')
  async alterarSituacao(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AlterarSituacaoDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderAluno(await this.service.alterarSituacao(id, dto.ativo, autor));
  }

  @Delete(':id')
  excluir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.excluir(id, autor);
  }
}
