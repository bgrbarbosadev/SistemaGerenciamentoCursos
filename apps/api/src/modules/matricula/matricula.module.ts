import { Module } from '@nestjs/common';
import { SecurityModule } from '../../security/security.module';
import { AlunoModule } from '../aluno/aluno.module';
import { CursoModule } from '../curso/curso.module';
import { TurmaModule } from '../turma/turma.module';
import { AcessoTurmaService } from './acesso-turma.service';
import { MatriculaController } from './matricula.controller';
import { MatriculaRepository } from './matricula.repository';
import { MatriculaService } from './matricula.service';
import { MinhasTurmasController } from './minhas-turmas.controller';

@Module({
  imports: [SecurityModule, AlunoModule, CursoModule, TurmaModule],
  controllers: [MatriculaController, MinhasTurmasController],
  providers: [MatriculaService, MatriculaRepository, AcessoTurmaService],
  exports: [MatriculaService, AcessoTurmaService],
})
export class MatriculaModule {}
