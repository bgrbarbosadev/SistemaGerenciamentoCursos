import { Module } from '@nestjs/common';
import { BackupController } from './backup.controller';
import { BackupRepository } from './backup.repository';
import { BackupService } from './backup.service';
import { RestauracaoRepository } from './restauracao.repository';

@Module({
  controllers: [BackupController],
  providers: [BackupRepository, RestauracaoRepository, BackupService],
})
export class BackupModule {}
