import { Body, Controller, Delete, HttpCode, Get, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { SalvarTurmaDto } from './dtos/salvar-turma.dto';
import { responderTurma } from './dtos/turma-resposta.dto';
import { TurmaService } from './turma.service';

@Perfis('SECRETARIA')
@Controller('turmas')
export class TurmaController {
  constructor(private readonly service: TurmaService) {}

  @Get()
  async listar() {
    return (await this.service.listar()).map(responderTurma);
  }

  @Get(':id')
  async buscar(@Param('id', ParseUUIDPipe) id: string) {
    return responderTurma(await this.service.buscar(id));
  }

  @Post()
  async criar(@Body() dto: SalvarTurmaDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderTurma(await this.service.salvar(null, dto, autor));
  }

  @Put(':id')
  async alterar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarTurmaDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return responderTurma(await this.service.salvar(id, dto, autor));
  }

  @Delete(':id')
  @HttpCode(204)
  excluir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.excluir(id, autor);
  }
}
