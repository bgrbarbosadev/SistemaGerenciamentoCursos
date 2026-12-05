import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, StreamableFile, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { EnviosService } from '../../commons/armazenamento/envios.service';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { responderTurma } from '../turma/dtos/turma-resposta.dto';
import { ConteudoService } from './conteudo.service';
import { responderConteudo } from './dtos/conteudo-resposta.dto';
import { CopiarConteudoDto } from './dtos/copiar-conteudo.dto';
import { CriarConteudoDto } from './dtos/criar-conteudo.dto';
import { SalvarConteudoDto } from './dtos/salvar-conteudo.dto';
import { TAMANHO_MAXIMO } from './regras';

/** Aberto a qualquer usuário logado; o service confere o vínculo com a turma. */
@Controller()
export class ConteudoController {
  constructor(
    private readonly service: ConteudoService,
    private readonly envios: EnviosService,
  ) {}

  @Get('turmas/:turmaId/conteudos')
  async listar(@Param('turmaId', ParseUUIDPipe) turmaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return (await this.service.listar(turmaId, usuario)).map(responderConteudo);
  }

  @Post('turmas/:turmaId/conteudos')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: TAMANHO_MAXIMO, files: 1 } }))
  async criar(
    @Param('turmaId', ParseUUIDPipe) turmaId: string,
    @Body() { chaveEnvio, nomeArquivo, ...dto }: CriarConteudoDto,
    @UploadedFile() arquivo: Express.Multer.File | undefined,
    @UsuarioAtual() usuario: UsuarioAutenticado,
  ) {
    // O nome chega em latin1; sem a conversão, os acentos se perdem.
    let enviado = arquivo ? { nome: Buffer.from(arquivo.originalname, 'latin1').toString('utf8'), dados: arquivo.buffer } : null;
    if (!enviado && chaveEnvio) enviado = { nome: nomeArquivo ?? '', dados: await this.envios.receber(chaveEnvio, usuario.id, TAMANHO_MAXIMO) };
    return responderConteudo(await this.service.criar(turmaId, dto, enviado, usuario));
  }

  @Get('turmas/:turmaId/conteudos/origens')
  async origens(@Param('turmaId', ParseUUIDPipe) turmaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return (await this.service.origens(turmaId, usuario)).map(({ itens, ...turma }) => ({ ...responderTurma(turma), itens }));
  }

  @Post('turmas/:turmaId/conteudos/copiar')
  copiar(@Param('turmaId', ParseUUIDPipe) turmaId: string, @Body() dto: CopiarConteudoDto, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.service.copiar(turmaId, dto.origemTurmaId, usuario);
  }

  @Put('conteudos/:id')
  async alterar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarConteudoDto, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return responderConteudo(await this.service.alterar(id, dto, usuario));
  }

  @Delete('conteudos/:id')
  @HttpCode(204)
  async excluir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    await this.service.excluir(id, usuario);
  }

  @Get('conteudos/:id/arquivo')
  async baixar(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    const { arquivo, fluxo } = await this.service.baixar(id, usuario);
    return new StreamableFile(fluxo, {
      type: arquivo.tipo,
      length: arquivo.tamanho,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(arquivo.nomeOriginal)}`,
    });
  }
}
