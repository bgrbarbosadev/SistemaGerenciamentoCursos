import { Module } from '@nestjs/common';
import { PessoaModule } from '../pessoa/pessoa.module';
import { ProfessorController } from './professor.controller';
import { ProfessorService } from './professor.service';

@Module({
  imports: [PessoaModule],
  controllers: [ProfessorController],
  providers: [ProfessorService],
  exports: [ProfessorService],
})
export class ProfessorModule {}
