import { Module } from '@nestjs/common';
import { SecurityModule } from '../../security/security.module';
import { PessoaController } from './pessoa.controller';
import { PessoaRepository } from './pessoa.repository';
import { PessoaService } from './pessoa.service';

@Module({
  imports: [SecurityModule],
  controllers: [PessoaController],
  providers: [PessoaService, PessoaRepository],
  exports: [PessoaService],
})
export class PessoaModule {}
