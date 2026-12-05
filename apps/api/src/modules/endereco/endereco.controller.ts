import { Controller, Get, Param } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import type { EnderecoRespostaDto } from './dtos/endereco-resposta.dto';
import { EnderecoService } from './endereco.service';

@Perfis('SECRETARIA')
@Controller('enderecos')
export class EnderecoController {
  constructor(private readonly service: EnderecoService) {}

  @Get('cep/:cep')
  porCep(@Param('cep') cep: string): Promise<EnderecoRespostaDto> {
    return this.service.porCep(cep);
  }
}
