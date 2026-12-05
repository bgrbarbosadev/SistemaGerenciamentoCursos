import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validarEnv } from './env';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validarEnv })],
})
export class AppConfigModule {}
