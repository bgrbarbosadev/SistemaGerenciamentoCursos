import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Conta tentativas por endereço de rede E e-mail informado. Só pelo endereço, vários alunos
 * entrando pelo mesmo Wi-Fi se bloqueariam uns aos outros.
 */
@Injectable()
export class LimiteAcessoGuard extends ThrottlerGuard {
  protected async getTracker(requisicao: Record<string, any>): Promise<string> {
    const email = requisicao.body?.email;
    return typeof email === 'string' ? `${requisicao.ip}:${email.trim().toLowerCase().slice(0, 200)}` : requisicao.ip;
  }
}
