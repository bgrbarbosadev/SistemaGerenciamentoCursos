import { Module } from '@nestjs/common';
import { PainelController } from './painel.controller';
import { PainelRepository } from './painel.repository';
import { PainelService } from './painel.service';

@Module({
  controllers: [PainelController],
  providers: [PainelRepository, PainelService],
})
export class PainelModule {}
