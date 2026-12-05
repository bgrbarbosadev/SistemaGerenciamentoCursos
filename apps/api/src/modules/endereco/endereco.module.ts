import { Module } from '@nestjs/common';
import { EnderecoController } from './endereco.controller';
import { EnderecoRepository } from './endereco.repository';
import { EnderecoService } from './endereco.service';

@Module({
  controllers: [EnderecoController],
  providers: [EnderecoRepository, EnderecoService],
})
export class EnderecoModule {}
