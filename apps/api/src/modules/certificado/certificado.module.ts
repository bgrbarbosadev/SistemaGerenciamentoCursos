import { Module } from '@nestjs/common';
import { CertificadoController } from './certificado.controller';
import { CertificadoRepository } from './certificado.repository';
import { CertificadoService } from './certificado.service';

@Module({
  controllers: [CertificadoController],
  providers: [CertificadoService, CertificadoRepository],
  exports: [CertificadoService],
})
export class CertificadoModule {}
