import { Module } from '@nestjs/common';
import { PessoaModule } from '../pessoa/pessoa.module';
import { AlunoController } from './aluno.controller';
import { AlunoService } from './aluno.service';

@Module({
  imports: [PessoaModule],
  controllers: [AlunoController],
  providers: [AlunoService],
  exports: [AlunoService],
})
export class AlunoModule {}
