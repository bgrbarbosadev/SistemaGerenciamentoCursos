import { BadRequestException, Injectable } from '@nestjs/common';
import { ArmazenamentoService } from './armazenamento.service';

/** Pasta dos envios diretos de uma pessoa: só ela pode escrever ali e usar o que escreveu. */
export const pastaDeEnvios = (usuarioId: string) => `envios/${usuarioId}/`;

export function ehEnvioDe(chave: string, usuarioId: string) {
  const pasta = pastaDeEnvios(usuarioId);
  return chave.startsWith(pasta) && /^[0-9a-f-]{36}$/.test(chave.slice(pasta.length));
}

@Injectable()
export class EnviosService {
  constructor(private readonly armazenamento: ArmazenamentoService) {}

  /** Entrega o conteúdo de um envio direto e o apaga: ele é só uma passagem. */
  async receber(chave: string, usuarioId: string, maximo: number): Promise<Buffer> {
    if (!ehEnvioDe(chave, usuarioId)) throw new BadRequestException('Envio inválido');
    const dados = await this.armazenamento.lerTudo(chave);
    if (!dados) throw new BadRequestException('O arquivo não chegou. Envie novamente.');
    await this.armazenamento.apagar(chave);
    if (dados.length > maximo) throw new BadRequestException('O arquivo é grande demais');
    return dados;
  }
}
