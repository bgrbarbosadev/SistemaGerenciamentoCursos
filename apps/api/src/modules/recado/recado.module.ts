import { Module } from '@nestjs/common';
import { MatriculaModule } from '../matricula/matricula.module';
import { RecadoController } from './recado.controller';
import { RecadoRepository } from './recado.repository';
import { RecadoService } from './recado.service';

@Module({
  imports: [MatriculaModule],
  controllers: [RecadoController],
  providers: [RecadoService, RecadoRepository],
  exports: [RecadoService],
})
export class RecadoModule {}
