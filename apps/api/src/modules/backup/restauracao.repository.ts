import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Env } from '../../config/env';

const executar = promisify(execFile);
// A partir de dist/modules/backup.
const API = resolve(__dirname, '../../..');
const SCRIPT = resolve(API, '../../scripts/restaurar.mjs');
const PRAZO = 5 * 60_000;

/** Backup que não pode ser usado: a mensagem é mostrada a quem pediu a restauração. */
export class BackupInvalido extends Error {}

export interface BackupAberto {
  pasta: string;
  descartar: () => Promise<void>;
}

const nomeSql = (nome: string) => `"${nome.replaceAll('"', '""')}"`;
const textoSql = (valor: string) => `'${valor.replaceAll("'", "''")}'`;
const cliente = (banco: string) => new PrismaClient({ datasourceUrl: `file:${banco.replaceAll('\\', '/')}?connection_limit=1` });

@Injectable()
export class RestauracaoRepository {
  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly prisma: PrismaService,
  ) {}

  /** Decifra em uma pasta temporária, atualiza a estrutura do banco e confere se dá para usar. Nada muda no sistema. */
  async abrir(arquivo: string, senha: string): Promise<BackupAberto> {
    const temporaria = await mkdtemp(join(tmpdir(), 'restauracao-'));
    const descartar = () => rm(temporaria, { recursive: true, force: true });
    try {
      const pasta = join(temporaria, 'conteudo');
      await executar(process.execPath, [SCRIPT, arquivo, pasta], { env: { ...process.env, BACKUP_SENHA: senha }, timeout: PRAZO })
        .catch(() => {
          throw new BackupInvalido('Senha incorreta, ou o arquivo não é um backup deste sistema.');
        });
      const banco = join(pasta, 'banco.db');
      if (!existsSync(banco)) throw new BackupInvalido('O backup não contém o banco de dados.');
      // Um backup antigo recebe as mudanças de estrutura feitas depois dele.
      await executar(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy', '--schema', join(API, 'prisma/schema.prisma')], {
        cwd: API,
        env: { ...process.env, DATABASE_URL: `file:${banco.replaceAll('\\', '/')}` },
        timeout: PRAZO,
      });
      await this.conferir(banco);
      return { pasta, descartar };
    } catch (erro) {
      await descartar();
      throw erro;
    }
  }

  /** Copia os arquivos e troca todos os registros em uma única transação: ou entra tudo, ou nada muda. */
  async aplicar({ pasta }: BackupAberto): Promise<void> {
    const arquivos = join(pasta, 'uploads');
    if (existsSync(arquivos)) {
      await cp(arquivos, resolve(API, this.config.get('ARMAZENAMENTO_DIR', { infer: true }) || './uploads'), { recursive: true });
    }
    const url = this.config.get('DATABASE_URL', { infer: true });
    const atual = cliente(resolve(API, 'prisma', url.slice('file:'.length)));
    try {
      await atual.$executeRawUnsafe('PRAGMA foreign_keys = OFF');
      await atual.$executeRawUnsafe(`ATTACH DATABASE ${textoSql(join(pasta, 'banco.db'))} AS copia`);
      const tabelas = await this.tabelas(atual, 'main');
      if (tabelas.join() !== (await this.tabelas(atual, 'copia')).join()) throw new BackupInvalido('O backup é de uma versão diferente do sistema.');
      const trocas = [];
      for (const tabela of tabelas) {
        const colunas = await this.colunas(atual, tabela, 'main');
        if (colunas.join() !== (await this.colunas(atual, tabela, 'copia')).join()) throw new BackupInvalido('O backup é de uma versão diferente do sistema.');
        const lista = colunas.map(nomeSql).join(', ');
        trocas.push(`DELETE FROM main.${nomeSql(tabela)}`, `INSERT INTO main.${nomeSql(tabela)} (${lista}) SELECT ${lista} FROM copia.${nomeSql(tabela)}`);
      }
      // Sessões e links de antes da restauração deixam de valer.
      trocas.push('UPDATE main."Usuario" SET "versaoSessao" = abs(random() % 1000000000)', 'DELETE FROM main."TokenAcesso"');
      await atual.$transaction(trocas.map((comando) => atual.$executeRawUnsafe(comando)));
    } finally {
      await atual.$disconnect();
    }
  }

  /** Registra a restauração no banco já restaurado, em nome de quem pediu (ou de outra conta da secretaria). */
  async registrar(email: string, origem: string): Promise<void> {
    const autor =
      (await this.prisma.usuario.findUnique({ where: { email } })) ?? (await this.prisma.usuario.findFirst({ where: { ehSecretaria: true } }));
    if (autor) await auditar(this.prisma, autor.id, 'RESTAURAR', 'Backup', origem);
  }

  private async conferir(banco: string): Promise<void> {
    const copia = cliente(banco);
    try {
      const secretaria = await copia.usuario.count({ where: { ehSecretaria: true, senhaHash: { not: null }, pessoa: { ativo: true } } });
      if (!secretaria) throw new BackupInvalido('O backup não tem uma conta da secretaria com senha: ninguém conseguiria entrar.');
      const soltos = await copia.$queryRawUnsafe<unknown[]>('PRAGMA foreign_key_check');
      if (soltos.length) throw new BackupInvalido('O banco do backup está inconsistente.');
    } finally {
      await copia.$disconnect();
    }
  }

  private async tabelas(banco: PrismaClient, esquema: 'main' | 'copia'): Promise<string[]> {
    const linhas = await banco.$queryRawUnsafe<{ name: string }[]>(
      `SELECT name FROM ${esquema}.sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\' AND name <> '_prisma_migrations' ORDER BY name`,
    );
    return linhas.map((l) => l.name);
  }

  private async colunas(banco: PrismaClient, tabela: string, esquema: 'main' | 'copia'): Promise<string[]> {
    const linhas = await banco.$queryRawUnsafe<{ name: string }[]>(
      `SELECT name FROM pragma_table_info(${textoSql(tabela)}, '${esquema}') ORDER BY name`,
    );
    return linhas.map((l) => l.name);
  }
}
