import { Module } from '@nestjs/common';
import { CursoModule } from '../curso/curso.module';
import { MatriculaModule } from '../matricula/matricula.module';
import { PresencaController } from './presenca.controller';
import { PresencaRepository } from './presenca.repository';
import { PresencaService } from './presenca.service';

@Module({
  imports: [CursoModule, MatriculaModule],
  controllers: [PresencaController],
  providers: [PresencaService, PresencaRepository],
  exports: [PresencaService],
})
export class PresencaModule {}
