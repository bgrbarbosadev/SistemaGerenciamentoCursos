import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ArmazenamentoService } from '../../commons/armazenamento/armazenamento.service';
import { maiusculas, maiusculasOuNulo } from '../../commons/validadores/texto';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { AcessoTurmaService } from '../matricula/acesso-turma.service';
import type { Turma } from '../turma/turma.entity';
import type { Conteudo } from './conteudo.entity';
import { ConteudoRepository, DadosConteudo } from './conteudo.repository';
import type { SalvarConteudoDto } from './dtos/salvar-conteudo.dto';
import { ehLinkDoYoutube, EXTENSOES, tipoDoArquivo } from './regras';

export interface ArquivoEnviado {
  nome: string;
  dados: Buffer;
}

const assinatura = (c: Conteudo) => JSON.stringify([c.titulo, c.tipo, c.texto, c.link, c.arquivo?.id]);

@Injectable()
export class ConteudoService {
  constructor(
    private readonly repository: ConteudoRepository,
    private readonly acesso: AcessoTurmaService,
    private readonly armazenamento: ArmazenamentoService,
  ) {}

  async listar(turmaId: string, usuario: UsuarioAutenticado): Promise<Conteudo[]> {
    await this.acesso.consultar(turmaId, usuario);
    const itens = await this.repository.daTurma(turmaId);
    return itens.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR', { numeric: true }));
  }

  async criar(turmaId: string, dto: SalvarConteudoDto, enviado: ArquivoEnviado | null, usuario: UsuarioAutenticado) {
    await this.turmaEditavel(turmaId, usuario);
    const dados = this.validar(dto, !!enviado);
    if (!enviado) return this.repository.criar(turmaId, dados, null, usuario.id);

    const tipo = tipoDoArquivo(enviado.nome);
    if (!tipo) throw new BadRequestException(`Tipo de arquivo não aceito. Use: ${EXTENSOES}`);
    if (!enviado.dados.length) throw new BadRequestException('O arquivo está vazio');
    const chave = await this.armazenamento.salvar(enviado.dados);
    try {
      const arquivo = { nomeOriginal: enviado.nome, tipo, tamanho: enviado.dados.length, chave };
      return await this.repository.criar(turmaId, dados, arquivo, usuario.id);
    } catch (erro) {
      await this.armazenamento.apagar(chave);
      throw erro;
    }
  }

  async alterar(id: string, dto: SalvarConteudoDto, usuario: UsuarioAutenticado) {
    const atual = await this.buscar(id);
    await this.turmaEditavel(atual.turmaId, usuario);
    return this.repository.alterar(id, this.validar(dto, !!atual.arquivo), usuario.id);
  }

  async excluir(id: string, usuario: UsuarioAutenticado): Promise<void> {
    const atual = await this.buscar(id);
    await this.turmaEditavel(atual.turmaId, usuario);
    const chave = await this.repository.excluir(id, usuario.id);
    if (chave) await this.armazenamento.apagar(chave);
  }

  async baixar(id: string, usuario: UsuarioAutenticado) {
    const conteudo = await this.buscar(id);
    await this.acesso.consultar(conteudo.turmaId, usuario);
    if (!conteudo.arquivo) throw new NotFoundException('Este conteúdo não tem arquivo');
    return { arquivo: conteudo.arquivo, fluxo: await this.armazenamento.ler(conteudo.arquivo.chave) };
  }

  /** Outras turmas do mesmo curso, administradas pelo usuário, que têm conteúdo. */
  async origens(turmaId: string, usuario: UsuarioAutenticado): Promise<(Turma & { itens: number })[]> {
    const destino = await this.acesso.administrar(turmaId, usuario);
    const { lecionando } = await this.acesso.minhasTurmas(usuario);
    const candidatas = usuario.perfis.includes('SECRETARIA') ? await this.acesso.todas() : lecionando;
    const comItens = await Promise.all(
      candidatas
        .filter((t) => t.cursoId === destino.cursoId && t.id !== destino.id)
        .map(async (t) => ({ ...t, itens: (await this.repository.daTurma(t.id)).length })),
    );
    return comItens.filter((t) => t.itens > 0);
  }

  async copiar(turmaId: string, origemTurmaId: string, usuario: UsuarioAutenticado): Promise<{ copiados: number }> {
    const destino = await this.turmaEditavel(turmaId, usuario);
    const origem = await this.acesso.administrar(origemTurmaId, usuario);
    if (origem.id === destino.id || origem.cursoId !== destino.cursoId) {
      throw new BadRequestException('Copie de outra turma do mesmo curso');
    }
    const existentes = new Set((await this.repository.daTurma(turmaId)).map(assinatura));
    const novos = (await this.repository.daTurma(origemTurmaId)).filter((c) => !existentes.has(assinatura(c)));
    await this.repository.copiar(turmaId, novos, usuario.id);
    return { copiados: novos.length };
  }

  private async buscar(id: string): Promise<Conteudo> {
    const conteudo = await this.repository.porId(id);
    if (!conteudo) throw new NotFoundException('Conteúdo não encontrado');
    return conteudo;
  }

  private async turmaEditavel(turmaId: string, usuario: UsuarioAutenticado): Promise<Turma> {
    const turma = await this.acesso.administrar(turmaId, usuario);
    if (turma.situacao !== 'ABERTA') throw new BadRequestException('A turma está encerrada');
    return turma;
  }

  private validar(dto: SalvarConteudoDto, temArquivo: boolean): DadosConteudo {
    const { titulo, tipo, texto = null, link = null } = dto;
    if (tipo === 'TEXTO' && !texto) throw new BadRequestException('Escreva o texto');
    if (tipo === 'VIDEO' && !(link && ehLinkDoYoutube(link))) throw new BadRequestException('Informe o link do vídeo no YouTube');
    if (tipo === 'ARQUIVO' && !temArquivo) throw new BadRequestException('Escolha o arquivo');
    if (tipo === 'EXERCICIO' && !(texto || link || temArquivo)) {
      throw new BadRequestException('O exercício precisa de um enunciado, um link ou um arquivo');
    }
    return { titulo: maiusculas(titulo), tipo, texto: maiusculasOuNulo(texto), link };
  }
}
