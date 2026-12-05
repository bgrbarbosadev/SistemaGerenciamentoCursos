import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { maiusculas } from '../../commons/validadores/texto';
import type { Endereco } from './endereco.entity';
import { EnderecoRepository } from './endereco.repository';

@Injectable()
export class EnderecoService {
  constructor(private readonly repository: EnderecoRepository) {}

  async porCep(informado: string): Promise<Endereco> {
    if (!/^\d{5}-?\d{3}$/.test(informado)) throw new BadRequestException('O CEP tem 8 dígitos');
    const endereco = await this.repository.porCep(informado.replace('-', ''));
    if (!endereco) throw new NotFoundException('CEP não encontrado. Preencha o endereço manualmente.');
    return {
      logradouro: maiusculas(endereco.logradouro),
      bairro: maiusculas(endereco.bairro),
      cidade: maiusculas(endereco.cidade),
      uf: maiusculas(endereco.uf),
    };
  }
}
