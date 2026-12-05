import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { AlterarSituacaoMatriculaDto } from './dtos/alterar-situacao-matricula.dto';
import { ListarMatriculasDto } from './dtos/listar-matriculas.dto';
import { MatricularDto } from './dtos/matricular.dto';
import { MatriculaService } from './matricula.service';

@Perfis('SECRETARIA')
@Controller('matriculas')
export class MatriculaController {
  constructor(private readonly service: MatriculaService) {}

  @Get()
  listar(@Query() { turmaId }: ListarMatriculasDto) {
    return this.service.daTurma(turmaId);
  }

  @Post()
  matricular(@Body() dto: MatricularDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.matricular(dto, autor);
  }

  @Patch(':id/situacao')
  alterarSituacao(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AlterarSituacaoMatriculaDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.alterarSituacao(id, dto.situacao, autor);
  }
}
