import { Module } from '@nestjs/common';
import { EnvioController } from './envio.controller';

@Module({ controllers: [EnvioController] })
export class EnvioModule {}
