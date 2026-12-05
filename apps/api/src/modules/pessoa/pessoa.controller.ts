import { Controller, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { PessoaService } from './pessoa.service';

@Perfis('SECRETARIA')
@Controller('pessoas')
export class PessoaController {
  constructor(private readonly service: PessoaService) {}

  @Post(':id/link-acesso')
  @HttpCode(204)
  async enviarLink(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.enviarLinkAcesso(id);
  }
}
