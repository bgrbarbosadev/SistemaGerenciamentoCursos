import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { AlterarSituacaoDto } from '../pessoa/dtos/alterar-situacao.dto';
import { ProfessorService } from './professor.service';
import { responderProfessor } from './dtos/professor-resposta.dto';
import { SalvarProfessorDto } from './dtos/salvar-professor.dto';

@Perfis('SECRETARIA')
@Controller('professores')
export class ProfessorController {
  constructor(private readonly service: ProfessorService) {}

  @Get()
  async listar() {
    return (await this.service.listar()).map(responderProfessor);
  }

  @Get(':id')
  async buscar(@Param('id', ParseUUIDPipe) id: string) {
    return responderProfessor(await this.service.buscar(id));
  }

  @Post()
  async cadastrar(@Body() dto: SalvarProfessorDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderProfessor(await this.service.cadastrar(dto, autor));
  }

  @Put(':id')
  async alterar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarProfessorDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderProfessor(await this.service.alterar(id, dto, autor));
  }

  @Patch(':id/situacao')
  async alterarSituacao(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AlterarSituacaoDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderProfessor(await this.service.alterarSituacao(id, dto.ativo, autor));
  }

  @Delete(':id')
  excluir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.excluir(id, autor);
  }
}
