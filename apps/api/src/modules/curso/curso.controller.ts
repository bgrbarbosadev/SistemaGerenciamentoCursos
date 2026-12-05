import { Body, Controller, Delete, HttpCode, Get, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { CursoService } from './curso.service';
import { SalvarCursoDto } from './dtos/salvar-curso.dto';

@Perfis('SECRETARIA')
@Controller('cursos')
export class CursoController {
  constructor(private readonly service: CursoService) {}

  @Get()
  listar() {
    return this.service.listar();
  }

  @Get(':id')
  buscar(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.buscar(id);
  }

  @Post()
  criar(@Body() dto: SalvarCursoDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.salvar(null, dto, autor);
  }

  @Put(':id')
  alterar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarCursoDto, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.salvar(id, dto, autor);
  }

  @Delete(':id')
  @HttpCode(204)
  excluir(@Param('id', ParseUUIDPipe) id: string, @UsuarioAtual() autor: UsuarioAutenticado) {
    return this.service.excluir(id, autor);
  }
}
