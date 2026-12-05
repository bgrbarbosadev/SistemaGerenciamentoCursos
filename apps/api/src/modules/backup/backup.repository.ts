import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { setTimeout as esperar } from 'node:timers/promises';
import { ArmazenamentoService } from '../../commons/armazenamento/armazenamento.service';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Env } from '../../config/env';
import type { Backup } from './backup.entity';
import { empacotar, Pacote } from './formato';
import { CHAVE_NO_BACKUP, NOME } from './regras';
import { acessoA, TABELAS, Tabelas } from './tabelas';

const PASTA = 'backups/';

@Injectable()
export class BackupRepository {
  private readonly logger = new Logger(BackupRepository.name);

  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly prisma: PrismaService,
    private readonly armazenamento: ArmazenamentoService,
  ) {}

  /** Mais recentes primeiro. */
  async listar(): Promise<Backup[]> {
    return (await this.armazenamento.listar(PASTA))
      .map(({ chave, tamanho, data }) => ({ nome: chave.slice(PASTA.length), tamanho, data: data.toISOString() }))
      .filter((b) => NOME.test(b.nome))
      .sort((a, b) => b.nome.localeCompare(a.nome));
  }

  /** Gera o arquivo criptografado com o banco e os anexos, guarda e apaga os mais antigos. */
  async criar(senha: string): Promise<string> {
    const tabelas = await this.lerBanco();
    const conteudo = await empacotar({ tabelas, arquivos: await this.lerArquivos(tabelas) }, senha);
    let nome = nomeDeAgora();
    // Dois backups no mesmo segundo teriam o mesmo nome.
    while ((await this.listar()).some((b) => b.nome === nome)) {
      await esperar(1000);
      nome = nomeDeAgora();
    }
    await this.armazenamento.guardar(PASTA + nome, conteudo);
    for (const antigo of (await this.listar()).slice(this.config.get('BACKUP_MANTER', { infer: true }))) {
      await this.armazenamento.apagar(PASTA + antigo.nome);
    }
    return nome;
  }

  /** Nulo quando não é um backup guardado. */
  async ler(nome: string): Promise<Buffer | null> {
    return NOME.test(nome) ? this.armazenamento.lerTudo(PASTA + nome) : null;
  }

  async abrir(nome: string) {
    if (!NOME.test(nome) || !(await this.listar()).some((b) => b.nome === nome)) return null;
    return this.armazenamento.ler(PASTA + nome);
  }

  async registrar(acao: string, nome: string, autorId: string): Promise<void> {
    await auditar(this.prisma, autorId, acao, 'Backup', nome);
  }

  /** Todas as tabelas, vistas no mesmo instante mesmo com o sistema em uso. */
  private lerBanco(): Promise<Tabelas> {
    return this.prisma.$transaction(
      async (tx) => {
        const tabelas = {} as Tabelas;
        for (const tabela of TABELAS) tabelas[tabela] = await acessoA(tx, tabela).findMany();
        return tabelas;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead, timeout: 60_000, maxWait: 20_000 },
    );
  }

  private async lerArquivos(tabelas: Tabelas): Promise<Pacote['arquivos']> {
    const assinaturas = (await this.armazenamento.listar('assinaturas/')).map((a) => a.chave);
    const chaves = [...tabelas.Arquivo.map((a) => String(a.chave)), ...assinaturas].filter((c) => CHAVE_NO_BACKUP.test(c));
    const arquivos: Pacote['arquivos'] = [];
    for (const chave of chaves) {
      const dados = await this.armazenamento.lerTudo(chave);
      if (dados) arquivos.push({ chave, dados });
      else this.logger.warn(`Arquivo ausente no armazenamento, fora do backup: ${chave}`);
    }
    return arquivos;
  }
}

const nomeDeAgora = () => `backup-${new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15)}.bin`;
