import { Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import { ArmazenamentoService } from '../../commons/armazenamento/armazenamento.service';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import { BackupInvalido, desempacotar, Pacote } from './formato';
import { CHAVE_NO_BACKUP } from './regras';
import { acessoA, colunasDe, TABELAS } from './tabelas';

const LOTE = 500;

@Injectable()
export class RestauracaoRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly armazenamento: ArmazenamentoService,
  ) {}

  /** Decifra e confere se dá para usar. Nada muda no sistema. */
  async abrir(arquivo: Buffer, senha: string): Promise<Pacote> {
    const pacote = await desempacotar(arquivo, senha);
    conferir(pacote);
    return pacote;
  }

  /** Grava os anexos e troca todos os registros em uma única transação: ou entra tudo, ou nada muda. */
  async aplicar({ tabelas, arquivos }: Pacote): Promise<void> {
    for (const { chave, dados } of arquivos) await this.armazenamento.guardar(chave, dados);
    await this.prisma.$transaction(
      async (tx) => {
        for (const tabela of [...TABELAS].reverse()) await acessoA(tx, tabela).deleteMany();
        for (const tabela of TABELAS) {
          // Links de acesso de antes da restauração deixam de valer.
          if (tabela === 'TokenAcesso') continue;
          const linhas = tabelas[tabela];
          for (let i = 0; i < linhas.length; i += LOTE) await acessoA(tx, tabela).createMany({ data: linhas.slice(i, i + LOTE) });
        }
        // As sessões abertas também.
        await tx.usuario.updateMany({ data: { versaoSessao: randomInt(1_000_000_000) } });
      },
      { timeout: 120_000, maxWait: 20_000 },
    );
  }

  /** Registra a restauração no banco já restaurado, em nome de quem pediu (ou de outra conta da secretaria). */
  async registrar(email: string, origem: string): Promise<void> {
    const autor =
      (await this.prisma.usuario.findUnique({ where: { email } })) ?? (await this.prisma.usuario.findFirst({ where: { ehSecretaria: true } }));
    if (autor) await auditar(this.prisma, autor.id, 'RESTAURAR', 'Backup', origem);
  }
}

function conferir({ tabelas, arquivos }: Pacote) {
  for (const tabela of TABELAS) {
    const colunas = new Set(colunasDe(tabela));
    if (!Array.isArray(tabelas[tabela]) || tabelas[tabela].some((linha) => Object.keys(linha).some((c) => !colunas.has(c)))) {
      throw new BackupInvalido('O backup é de uma versão diferente do sistema.');
    }
  }
  const ativos = new Set(tabelas.Pessoa.filter((p) => p.ativo).map((p) => p.id));
  if (!tabelas.Usuario.some((u) => u.ehSecretaria && u.senhaHash && ativos.has(u.pessoaId))) {
    throw new BackupInvalido('O backup não tem uma conta da secretaria com senha: ninguém conseguiria entrar.');
  }
  if (arquivos.some((a) => !CHAVE_NO_BACKUP.test(a.chave))) throw new BackupInvalido('O backup contém arquivos inesperados.');
}
