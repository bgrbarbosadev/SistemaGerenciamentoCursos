import { Injectable } from '@nestjs/common';
import { auditar } from '../../commons/auditoria/auditar';
import { PrismaService } from '../../commons/database/prisma.service';
import type { Arquivo, Conteudo } from './conteudo.entity';

const incluir = { arquivo: true } as const;
export type DadosConteudo = Pick<Conteudo, 'titulo' | 'tipo' | 'texto' | 'link'>;
export type NovoArquivo = Omit<Arquivo, 'id'>;

@Injectable()
export class ConteudoRepository {
  constructor(private readonly prisma: PrismaService) {}

  daTurma(turmaId: string): Promise<Conteudo[]> {
    return this.prisma.conteudo.findMany({ where: { turmaId }, include: incluir });
  }

  porId(id: string): Promise<Conteudo | null> {
    return this.prisma.conteudo.findUnique({ where: { id }, include: incluir });
  }

  criar(turmaId: string, dados: DadosConteudo, arquivo: NovoArquivo | null, autorId: string): Promise<Conteudo> {
    return this.prisma.$transaction(async (tx) => {
      const conteudo = await tx.conteudo.create({
        data: { ...dados, turma: { connect: { id: turmaId } }, ...(arquivo && { arquivo: { create: arquivo } }) },
        include: incluir,
      });
      await auditar(tx, autorId, 'CRIAR', 'Conteudo', conteudo.id);
      return conteudo;
    });
  }

  alterar(id: string, dados: DadosConteudo, autorId: string): Promise<Conteudo> {
    return this.prisma.$transaction(async (tx) => {
      const conteudo = await tx.conteudo.update({ where: { id }, data: dados, include: incluir });
      await auditar(tx, autorId, 'ALTERAR', 'Conteudo', id);
      return conteudo;
    });
  }

  /** Devolve a chave do arquivo que ficou sem uso, para ser apagado do armazenamento. */
  excluir(id: string, autorId: string): Promise<string | null> {
    return this.prisma.$transaction(async (tx) => {
      const { arquivo } = await tx.conteudo.delete({ where: { id }, include: incluir });
      await auditar(tx, autorId, 'EXCLUIR', 'Conteudo', id);
      if (!arquivo || (await tx.conteudo.count({ where: { arquivoId: arquivo.id } }))) return null;
      await tx.arquivo.delete({ where: { id: arquivo.id } });
      return arquivo.chave;
    });
  }

  /** Os novos registros apontam para o mesmo arquivo: nada é duplicado no armazenamento. */
  copiar(turmaId: string, itens: Conteudo[], autorId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      for (const { titulo, tipo, texto, link, arquivo } of itens) {
        const novo = await tx.conteudo.create({ data: { turmaId, titulo, tipo, texto, link, arquivoId: arquivo?.id } });
        await auditar(tx, autorId, 'COPIAR', 'Conteudo', novo.id);
      }
    });
  }
}
