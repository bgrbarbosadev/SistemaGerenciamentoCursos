import { Global, Module } from '@nestjs/common';
import { ArmazenamentoService } from './armazenamento/armazenamento.service';
import { PrismaService } from './database/prisma.service';
import { EmailService } from './email/email.service';

@Global()
@Module({
  providers: [PrismaService, EmailService, ArmazenamentoService],
  exports: [PrismaService, EmailService, ArmazenamentoService],
})
export class CommonsModule {}
