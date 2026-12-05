import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env';
import type { Endereco } from './endereco.entity';

/** Consulta o serviço de CEP (formato do ViaCEP). Só o CEP é enviado para fora. */
@Injectable()
export class EnderecoRepository {
  private readonly logger = new Logger(EnderecoRepository.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** `cep` com exatamente 8 dígitos. Devolve nulo quando o CEP não existe. */
  async porCep(cep: string): Promise<Endereco | null> {
    try {
      const resposta = await fetch(`${this.config.get('CEP_URL', { infer: true })}/${cep}/json/`, { signal: AbortSignal.timeout(5000) });
      if (!resposta.ok) throw new Error(`resposta ${resposta.status}`);
      const dados = (await resposta.json()) as Record<string, unknown>;
      if (dados.erro) return null;
      const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '');
      return { logradouro: texto(dados.logradouro), bairro: texto(dados.bairro), cidade: texto(dados.localidade), uf: texto(dados.uf) };
    } catch (erro) {
      this.logger.warn(`Falha na consulta de CEP: ${erro instanceof Error ? erro.message : String(erro)}`);
      throw new ServiceUnavailableException('Consulta de CEP indisponível. Preencha o endereço manualmente.');
    }
  }
}
