import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Response } from 'express';
import type { Env } from '../config/env';
import { AuthService } from './auth.service';
import { COOKIE_SESSAO, DURACAO_SESSAO_SEGUNDOS } from './cookie';
import { Publico } from './decorators/publico.decorator';
import { AceitaSenhaProvisoria } from './decorators/senha-provisoria.decorator';
import { UsuarioAtual } from './decorators/usuario-atual.decorator';
import { DefinirSenhaDto } from './dtos/definir-senha.dto';
import { EntrarDto } from './dtos/entrar.dto';
import { RecuperarAcessoDto } from './dtos/recuperar-acesso.dto';
import { TrocarSenhaDto } from './dtos/trocar-senha.dto';
import type { UsuarioAutenticado } from './usuario.entity';

// Por pessoa (endereço de rede + e-mail).
const LIMITE_ESTRITO = { default: { limit: 5, ttl: 60_000 } };
// Sem e-mail na requisição, o limite é do endereço; o código do link já é impossível de adivinhar.
const LIMITE_LINK = { default: { limit: 30, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Publico()
  @Throttle(LIMITE_ESTRITO)
  @Post('entrar')
  @HttpCode(200)
  async entrar(@Body() dto: EntrarDto, @Res({ passthrough: true }) resposta: Response) {
    return this.gravarSessao(await this.auth.entrar(dto.email, dto.senha), resposta);
  }

  @AceitaSenhaProvisoria()
  @Throttle(LIMITE_ESTRITO)
  @Post('trocar-senha')
  @HttpCode(200)
  async trocarSenha(@UsuarioAtual() atual: UsuarioAutenticado, @Body() dto: TrocarSenhaDto, @Res({ passthrough: true }) resposta: Response) {
    return this.gravarSessao(await this.auth.trocarSenhaProvisoria(atual.id, dto.senha), resposta);
  }

  @Publico()
  @Post('sair')
  @HttpCode(204)
  sair(@Res({ passthrough: true }) resposta: Response) {
    resposta.clearCookie(COOKIE_SESSAO, this.opcoesCookie());
  }

  @Publico()
  @Throttle(LIMITE_ESTRITO)
  @Post('recuperar')
  @HttpCode(202)
  async recuperar(@Body() dto: RecuperarAcessoDto) {
    await this.auth.solicitarRecuperacao(dto.email);
    return { mensagem: 'Se o e-mail estiver cadastrado, você receberá um link.' };
  }

  @Publico()
  @Throttle(LIMITE_LINK)
  @Post('definir-senha')
  @HttpCode(204)
  async definirSenha(@Body() dto: DefinirSenhaDto) {
    await this.auth.definirSenha(dto.codigo, dto.senha);
  }

  @AceitaSenhaProvisoria()
  @Get('eu')
  eu(@UsuarioAtual() usuario: UsuarioAutenticado) {
    return usuario;
  }

  private gravarSessao({ sessao, usuario }: { sessao: string; usuario: UsuarioAutenticado }, resposta: Response) {
    resposta.cookie(COOKIE_SESSAO, sessao, { ...this.opcoesCookie(), maxAge: DURACAO_SESSAO_SEGUNDOS * 1000 });
    return usuario;
  }

  private opcoesCookie(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'strict',
      secure: this.config.get('NODE_ENV', { infer: true }) !== 'development',
      path: '/',
    };
  }
}
