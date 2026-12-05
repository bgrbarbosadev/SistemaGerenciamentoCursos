import { Module } from '@nestjs/common';
import { MatriculaModule } from '../matricula/matricula.module';
import { ConteudoController } from './conteudo.controller';
import { ConteudoRepository } from './conteudo.repository';
import { ConteudoService } from './conteudo.service';

@Module({
  imports: [MatriculaModule],
  controllers: [ConteudoController],
  providers: [ConteudoService, ConteudoRepository],
  exports: [ConteudoService],
})
export class ConteudoModule {}
