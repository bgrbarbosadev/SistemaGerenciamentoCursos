import { Module } from '@nestjs/common';
import { CursoModule } from '../curso/curso.module';
import { ProfessorModule } from '../professor/professor.module';
import { TurmaController } from './turma.controller';
import { TurmaRepository } from './turma.repository';
import { TurmaService } from './turma.service';

@Module({
  imports: [CursoModule, ProfessorModule],
  controllers: [TurmaController],
  providers: [TurmaService, TurmaRepository],
  exports: [TurmaService],
})
export class TurmaModule {}
