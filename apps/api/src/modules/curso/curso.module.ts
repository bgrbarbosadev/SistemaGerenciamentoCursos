import { Module } from '@nestjs/common';
import { CursoController } from './curso.controller';
import { CursoRepository } from './curso.repository';
import { CursoService } from './curso.service';

@Module({
  controllers: [CursoController],
  providers: [CursoService, CursoRepository],
  exports: [CursoService],
})
export class CursoModule {}
