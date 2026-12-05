import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Env } from '../../config/env';
import type { Backup } from './backup.entity';

const NOME = /^backup-\d{8}-\d{6}\.bin$/;
// A partir de dist/modules/backup.
const API = resolve(__dirname, '../../..');
const SCRIPT = resolve(API, '../../scripts/backup.mjs');

@Injectable()
export class BackupRepository {
  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly prisma: PrismaService,
  ) {}

  private get pasta() {
    return resolve(API, this.config.get('BACKUP_DIR', { infer: true }) || '../../backups');
  }

  /** Mais recentes primeiro. */
  async listar(): Promise<Backup[]> {
    let nomes: string[];
    try {
      nomes = await readdir(this.pasta);
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw erro;
    }
    return Promise.all(
      nomes.filter((n) => NOME.test(n)).sort().reverse().map(async (nome) => {
        const { size, mtime } = await stat(join(this.pasta, nome));
        return { nome, tamanho: size, data: mtime.toISOString() };
      }),
    );
  }

  /** Executa o mesmo script do `npm run backup`. A senha vai por variável de ambiente, nunca na linha de comando. */
  async criar(senha: string): Promise<string> {
    const { stdout } = await promisify(execFile)(process.execPath, [SCRIPT], {
      env: { ...process.env, BACKUP_SENHA: senha },
      timeout: 5 * 60_000,
    });
    const nome = /Backup criado: (.+\.bin)/.exec(stdout)?.[1];
    if (!nome) throw new Error(`Resposta inesperada do backup: ${stdout}`);
    return basename(nome);
  }

  async caminho(nome: string) {
    if (!NOME.test(nome) || !(await this.listar()).some((b) => b.nome === nome)) return null;
    return join(this.pasta, nome);
  }

  async abrir(nome: string) {
    const caminho = await this.caminho(nome);
    return caminho ? createReadStream(caminho) : null;
  }

  async registrar(acao: string, nome: string, autorId: string): Promise<void> {
    await auditar(this.prisma, autorId, acao, 'Backup', nome);
  }
}
