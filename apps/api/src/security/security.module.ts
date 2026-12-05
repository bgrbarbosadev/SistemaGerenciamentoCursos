import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import type { Env } from '../config/env';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { DURACAO_SESSAO_SEGUNDOS } from './cookie';
import { AutenticacaoGuard } from './guards/autenticacao.guard';
import { LimiteAcessoGuard } from './guards/limite-acesso.guard';
import { UsuarioRepository } from './usuario.repository';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        secret: config.get('JWT_SECRET', { infer: true }),
        signOptions: { expiresIn: DURACAO_SESSAO_SEGUNDOS },
      }),
    }),
    ThrottlerModule.forRoot([{ limit: 600, ttl: 60_000 }]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UsuarioRepository,
    { provide: APP_GUARD, useClass: LimiteAcessoGuard },
    { provide: APP_GUARD, useClass: AutenticacaoGuard },
  ],
  exports: [AuthService, UsuarioRepository],
})
export class SecurityModule {}
