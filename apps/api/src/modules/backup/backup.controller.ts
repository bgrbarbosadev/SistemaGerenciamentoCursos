import { Body, Controller, Get, HttpCode, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { Perfis } from '../../security/decorators/perfis.decorator';
import { UsuarioAtual } from '../../security/decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { BackupService } from './backup.service';
import { CriarBackupDto } from './dtos/criar-backup.dto';
import { RestaurarBackupDto } from './dtos/restaurar-backup.dto';
import { TAMANHO_MAXIMO } from './regras';

@Perfis('SECRETARIA')
@Controller('backup')
export class BackupController {
  constructor(private readonly service: BackupService) {}

  @Get()
  listar() {
    return this.service.listar();
  }

  @Post()
  criar(@Body() { senha }: CriarBackupDto, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return this.service.criar(senha, usuario);
  }

  @Post('restaurar')
  @HttpCode(200)
  // O arquivo vai para o disco: um backup pode ser grande demais para a memória.
  @UseInterceptors(FileInterceptor('arquivo', { dest: tmpdir(), limits: { fileSize: TAMANHO_MAXIMO, files: 1 } }))
  async restaurar(
    @Body() dto: RestaurarBackupDto,
    @UploadedFile() arquivo: Express.Multer.File | undefined,
    @UsuarioAtual() usuario: UsuarioAutenticado,
  ) {
    try {
      return await this.service.restaurar(dto, arquivo && (await readFile(arquivo.path)), usuario);
    } finally {
      if (arquivo) await rm(arquivo.path, { force: true });
    }
  }

  @Get(':nome')
  async baixar(@Param('nome') nome: string, @UsuarioAtual() usuario: UsuarioAutenticado) {
    return new StreamableFile(await this.service.baixar(nome, usuario), {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${nome}"`,
    });
  }
}
