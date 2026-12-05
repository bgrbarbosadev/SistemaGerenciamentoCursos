import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { responderRecado } from './dtos/recado-resposta.dto';
import { SalvarRecadoDto } from './dtos/salvar-recado.dto';
import { RecadoService } from './recado.service';

const LIMITE_ENVIO = { default: { limit: 10, ttl: 60_000 } };

/** O vínculo com a turma é conferido no service. */
@Controller()
export class RecadoController {
  constructor(private readonly service: RecadoService) {}

  @Get('turmas/:turmaId/recados')
  async daTurma(@Param('turmaId', ParseUUIDPipe) turmaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    const { gestor, recados } = await this.service.daTurma(turmaId, usuario);
    return recados.map((r) => responderRecado(r, gestor));
  }

  @Get('recados/meus')
  async meus(@UsuarioAtual() usuario: UsuarioAutenticado) {
    return (await this.service.meus(usuario)).map(({ recado, cursoNome }) => ({ ...responderRecado(recado, false), cursoNome }));
  }

  @Throttle(LIMITE_ENVIO)
  @Post('turmas/:turmaId/recados')
  async publicar(@Param('turmaId', ParseUUIDPipe) turmaId: string, @Body() dto: SalvarRecadoDto, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return responderRecado(await this.service.publicar(turmaId, dto, usuario), true);
  }

  @Throttle(LIMITE_ENVIO)
  @Post('recados/:id/reenviar')
  async reenviar(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return responderRecado(await this.service.reenviar(id, usuario), true);
  }

  @Delete('recados/:id')
  @HttpCode(204)
  async excluir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    await this.service.excluir(id, usuario);
  }
}
