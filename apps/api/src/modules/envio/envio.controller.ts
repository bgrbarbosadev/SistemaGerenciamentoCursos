import { BadRequestException, Body, Controller, Get, HttpCode, NotFoundException, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { handleUpload, HandleUploadBody } from '@vercel/blob/client';
import type { Request } from 'express';
import { ArmazenamentoService } from '../../commons/armazenamento/armazenamento.service';
import { ehEnvioDe, pastaDeEnvios } from '../../commons/armazenamento/envios.service';
import type { Env } from '../../config/env';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { TAMANHO_MAXIMO as MAXIMO_DO_BACKUP } from '../backup/regras';
import { TAMANHO_MAXIMO as MAXIMO_DO_CONTEUDO } from '../conteudo/regras';

/**
 * Envio direto do navegador ao armazenamento, para arquivos maiores que o limite das funções da Vercel.
 * O servidor só autoriza: quem envia, para onde e até que tamanho.
 */
@Perfis('SECRETARIA', 'PROFESSOR')
@Controller('armazenamento')
export class EnvioController {
  constructor(
    private readonly armazenamento: ArmazenamentoService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Get()
  situacao(@UsuarioAtual() usuario: UsuarioAutenticado) {
    return { envioDireto: this.armazenamento.envioDireto, pasta: pastaDeEnvios(usuario.id) };
  }

  @Post('envio')
  @HttpCode(200)
  async autorizar(@Body() corpo: HandleUploadBody, @Req() requisicao: Request, @UsuarioAtual() usuario: UsuarioAutenticado) {
    if (!this.armazenamento.envioDireto) throw new NotFoundException('Envio direto não disponível');
    try {
      return await handleUpload({
        token: this.config.get('BLOB_READ_WRITE_TOKEN', { infer: true }),
        request: requisicao,
        body: corpo,
        onBeforeGenerateToken: async (caminho, finalidade) => {
          const backup = finalidade === 'backup';
          if (!ehEnvioDe(caminho, usuario.id) || (backup && !usuario.perfis.includes('SECRETARIA'))) throw new Error('Envio não autorizado');
          return { maximumSizeInBytes: backup ? MAXIMO_DO_BACKUP : MAXIMO_DO_CONTEUDO, addRandomSuffix: false };
        },
      });
    } catch (erro) {
      throw new BadRequestException(erro instanceof Error ? erro.message : 'Envio não autorizado');
    }
  }
}
