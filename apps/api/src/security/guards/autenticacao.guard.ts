import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service';
import { COOKIE_SESSAO } from '../cookie';
import { PERFIS } from '../decorators/perfis.decorator';
import { PUBLICO } from '../decorators/publico.decorator';
import { SENHA_PROVISORIA } from '../decorators/senha-provisoria.decorator';
import type { Perfil } from '../usuario.entity';

@Injectable()
export class AutenticacaoGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const alvos = [contexto.getHandler(), contexto.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(PUBLICO, alvos)) return true;

    const requisicao = contexto.switchToHttp().getRequest();
    const sessao: string | undefined = requisicao.cookies?.[COOKIE_SESSAO];
    if (!sessao) throw new UnauthorizedException('Faça login para continuar');
    requisicao.usuario = await this.auth.validarSessao(sessao);

    if (requisicao.usuario.trocarSenha && !this.reflector.getAllAndOverride<boolean>(SENHA_PROVISORIA, alvos)) {
      throw new ForbiddenException('Troque a senha provisória para continuar');
    }

    const exigidos = this.reflector.getAllAndOverride<Perfil[]>(PERFIS, alvos);
    if (exigidos?.length && !exigidos.some((perfil) => requisicao.usuario.perfis.includes(perfil))) {
      throw new ForbiddenException('Seu perfil não permite esta ação');
    }
    return true;
  }
}
