import { Controller, Get, Param, ParseUUIDPipe, Post, StreamableFile } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { CertificadoService } from './certificado.service';

@Controller('certificados')
export class CertificadoController {
  constructor(private readonly service: CertificadoService) {}

  @Get('meus')
  meus(@UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.service.meus(usuario);
  }

  @Perfis('SECRETARIA')
  @Get('turmas/:turmaId')
  daTurma(@Param('turmaId', ParseUUIDPipe) turmaId: string) {
    return this.service.daTurma(turmaId);
  }

  @Perfis('SECRETARIA')
  @Post('turmas/:turmaId/enviar')
  enviarDaTurma(@Param('turmaId', ParseUUIDPipe) turmaId: string) {
    return this.service.enviar({ turmaId });
  }

  @Perfis('SECRETARIA')
  @Post(':matriculaId/enviar')
  enviar(@Param('matriculaId', ParseUUIDPipe) matriculaId: string) {
    return this.service.enviar({ id: matriculaId });
  }

  @Get(':matriculaId/pdf')
  async pdf(@Param('matriculaId', ParseUUIDPipe) matriculaId: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    const { dados, conteudo } = await this.service.pdf(matriculaId, usuario);
    return new StreamableFile(conteudo, {
      type: 'application/pdf',
      length: conteudo.length,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(`Certificado - ${dados.nomeAluno}.pdf`)}`,
    });
  }
}
