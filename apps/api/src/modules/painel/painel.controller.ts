import { Controller, Get, Query } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { FiltroPainelDto } from './dtos/filtro-painel.dto';
import type { PainelRespostaDto } from './dtos/painel-resposta.dto';
import { PainelService } from './painel.service';

@Perfis('SECRETARIA')
@Controller('painel')
export class PainelController {
  constructor(private readonly service: PainelService) {}

  @Get()
  indicadores(@Query() { de, ate }: FiltroPainelDto): Promise<PainelRespostaDto> {
    return this.service.indicadores(de, ate);
  }
}
