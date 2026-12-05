import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { EncerrarTurmaDto } from './dtos/encerrar-turma.dto';
import { SalvarPresencaDto } from './dtos/salvar-presenca.dto';
import { PresencaService } from './presenca.service';

/** O vínculo com a turma é conferido no service. */
@Controller()
export class PresencaController {
  constructor(private readonly service: PresencaService) {}

  @Get('turmas/:turmaId/presencas')
  daTurma(@Param('turmaId', ParseUUIDPipe) turmaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.service.daTurma(turmaId, usuario);
  }

  @Put('turmas/:turmaId/presencas/:data')
  registrar(
    @Param('turmaId', ParseUUIDPipe) turmaId: string,
    @Param('data') data: string,
    @Body() dto: SalvarPresencaDto,
    @UsuarioAtual() usuario: UsuarioAutenticado,
  ) {
    return this.service.registrar(turmaId, data, dto.presentes, usuario);
  }

  @Delete('turmas/:turmaId/presencas/:data')
  @HttpCode(204)
  async excluir(@Param('turmaId', ParseUUIDPipe) turmaId: string, @Param('data') data: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    await this.service.excluirAula(turmaId, data, usuario);
  }

  @Get('minhas-turmas/:turmaId/frequencia')
  minha(@Param('turmaId', ParseUUIDPipe) turmaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.service.minha(turmaId, usuario);
  }

  @Perfis('SECRETARIA')
  @Post('turmas/:turmaId/encerrar')
  @HttpCode(200)
  encerrar(@Param('turmaId', ParseUUIDPipe) turmaId: string, @Body() dto: EncerrarTurmaDto, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.service.encerrar(turmaId, dto.dataConclusao, usuario);
  }

  @Perfis('SECRETARIA')
  @Post('turmas/:turmaId/reabrir')
  @HttpCode(204)
  async reabrir(@Param('turmaId', ParseUUIDPipe) turmaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    await this.service.reabrir(turmaId, usuario);
  }
}
