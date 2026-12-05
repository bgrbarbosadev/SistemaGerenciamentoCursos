import { Global, Module } from '@nestjs/common';
import { ArmazenamentoService } from './armazenamento/armazenamento.service';
import { EnviosService } from './armazenamento/envios.service';
import { PrismaService } from './database/prisma.service';
import { EmailService } from './email/email.service';

@Global()
@Module({
  providers: [PrismaService, EmailService, ArmazenamentoService, EnviosService],
  exports: [PrismaService, EmailService, ArmazenamentoService, EnviosService],
})
export class CommonsModule {}
