import { NestFactory } from '@nestjs/core';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { AppModule } from './app.module';
import { ArmazenamentoService } from './commons/armazenamento/armazenamento.service';
import { PrismaService } from './commons/database/prisma.service';
import { maiusculas } from './commons/validadores/texto';
import { ConteudoRepository } from './modules/conteudo/conteudo.repository';
import { tipoDoArquivo } from './modules/conteudo/regras';
import { Licao, MaterialDoCurso, MATERIAIS } from './seed-apostilas';

/**
 * Conteúdo FICTÍCIO das turmas de demonstração, com todos os tipos: textos, apostila em PDF de 40 páginas,
 * vídeos (buscas do YouTube sobre o tema) e exercícios (enunciado, link e arquivo), além de recados.
 * Execute depois de `db:seed:2026` e `db:seed:iniciacao`. Pode ser repetido: o que já existe é mantido.
 * Grava direto no repositório para alcançar também turmas encerradas.
 */

const PAGINAS = 40;
const A4: [number, number] = [595.28, 841.89];
const MARGEM = 60;
const UTIL = A4[0] - 2 * MARGEM;
const AZUL = rgb(0.12, 0.16, 0.27);
const DOURADO = rgb(0.66, 0.53, 0.29);
const CINZA = rgb(0.5, 0.5, 0.5);

interface Fontes {
  normal: PDFFont;
  negrito: PDFFont;
  italico: PDFFont;
}

/** Folha com um cursor que desce à medida que se escreve. */
class Folha {
  y = A4[1] - 80;
  constructor(readonly pagina: PDFPage, private readonly f: Fontes) {}

  texto(conteudo: string, { fonte = this.f.normal, tamanho = 12, cor = AZUL, depois = 8 } = {}) {
    let linha = '';
    const escrever = () => {
      this.pagina.drawText(linha, { x: MARGEM, y: this.y, size: tamanho, font: fonte, color: cor });
      this.y -= tamanho * 1.45;
    };
    for (const palavra of conteudo.split(' ')) {
      const tentativa = linha ? `${linha} ${palavra}` : palavra;
      if (linha && fonte.widthOfTextAtSize(tentativa, tamanho) > UTIL) {
        escrever();
        linha = palavra;
      } else linha = tentativa;
    }
    escrever();
    this.y -= depois;
  }

  titulo(conteudo: string, tamanho = 18) {
    this.texto(conteudo, { fonte: this.f.negrito, tamanho, depois: 6 });
    this.pagina.drawLine({ start: { x: MARGEM, y: this.y + 6 }, end: { x: MARGEM + 90, y: this.y + 6 }, thickness: 2, color: DOURADO });
    this.y -= 18;
  }

  subtitulo(conteudo: string) {
    this.texto(conteudo, { fonte: this.f.negrito, tamanho: 13, depois: 4 });
  }

  /** Linhas em branco para o aluno escrever. */
  pautas(quantas: number) {
    for (let i = 0; i < quantas && this.y > 80; i++) {
      this.pagina.drawLine({ start: { x: MARGEM, y: this.y }, end: { x: MARGEM + UTIL, y: this.y }, thickness: 0.5, color: CINZA });
      this.y -= 24;
    }
    this.y -= 8;
  }
}

function paginasDaLicao(nova: () => Folha, numero: number, [titulo, referencia, ideia, pontos, desafio]: Licao, f: Fontes) {
  const separar = (ponto: string) => {
    const corte = ponto.indexOf(':');
    return [ponto.slice(0, corte), ponto.slice(corte + 2)];
  };

  const a = nova();
  a.texto(`LIÇÃO ${numero}`, { fonte: f.negrito, tamanho: 11, cor: DOURADO, depois: 2 });
  a.titulo(titulo, 20);
  a.texto(`Texto bíblico: ${referencia}`, { fonte: f.italico, depois: 14 });
  a.subtitulo('Ideia central');
  a.texto(ideia, { depois: 14 });
  a.subtitulo('Para começar');
  a.texto(`Antes de seguir, leia ${referencia} com calma, de preferência em duas traduções. Observe quem fala, a quem se dirige e o que se repete. Registre abaixo a primeira impressão que o texto lhe causou.`);
  a.pautas(5);
  const [primeiro, explicacao] = separar(pontos[0]);
  a.subtitulo(`1. ${primeiro}`);
  a.texto(`${explicacao.charAt(0).toUpperCase()}${explicacao.slice(1)}`);
  a.texto('Pergunta: como esse ponto aparece no texto lido?', { fonte: f.italico });
  a.pautas(5);

  const b = nova();
  pontos.slice(1).forEach((ponto, i) => {
    const [nome, frase] = separar(ponto);
    b.subtitulo(`${i + 2}. ${nome}`);
    b.texto(`${frase.charAt(0).toUpperCase()}${frase.slice(1)}`);
    b.texto('Pense em uma situação concreta em que isso se aplica e descreva-a.', { fonte: f.italico });
    b.pautas(6);
  });
  b.subtitulo('Roteiro de estudo do texto');
  b.texto('Observar: o que o texto diz? Interpretar: o que significava para os primeiros leitores? Aplicar: o que pede de nós hoje?');
  b.pautas(4);

  const c = nova();
  c.titulo(`Para refletir: ${titulo}`, 15);
  [`O que a lição "${titulo}" mudou na sua maneira de pensar?`, 'Que dificuldade você encontra para praticar o que estudou?', 'Com quem você pode partilhar este aprendizado?'].forEach((pergunta, i) => {
    c.texto(`${i + 1}) ${pergunta}`);
    c.pautas(4);
  });
  c.subtitulo('Desafio da semana');
  c.texto(desafio, { depois: 12 });
  c.subtitulo('Anotações');
  c.pautas(8);
}

async function gerarApostila(material: MaterialDoCurso): Promise<Buffer> {
  const documento = await PDFDocument.create();
  documento.setTitle(`Apostila - ${material.curso}`);
  const f: Fontes = {
    normal: await documento.embedFont(StandardFonts.Helvetica),
    negrito: await documento.embedFont(StandardFonts.HelveticaBold),
    italico: await documento.embedFont(StandardFonts.HelveticaOblique),
  };
  const nova = () => new Folha(documento.addPage(A4), f);

  const capa = nova();
  capa.pagina.drawRectangle({ x: 30, y: 30, width: A4[0] - 60, height: A4[1] - 60, borderColor: AZUL, borderWidth: 3 });
  capa.y = 600;
  capa.texto('Escola de Capacitação Ministerial', { tamanho: 14, depois: 60 });
  capa.texto('APOSTILA DO CURSO', { fonte: f.negrito, cor: DOURADO, tamanho: 13 });
  capa.texto(material.curso, { fonte: f.negrito, tamanho: 32, depois: 220 });
  capa.texto('Material fictício, gerado para demonstração do sistema.', { fonte: f.italico, tamanho: 10, cor: CINZA });

  const sumario = nova();
  sumario.titulo('Sumário');
  sumario.texto('Apresentação ........ 3');
  material.licoes.forEach(([titulo], i) => sumario.texto(`Lição ${i + 1}. ${titulo} ........ ${4 + i * 3}`, { depois: 6 }));
  sumario.texto(`Conclusão ........ ${PAGINAS}`);

  const inicio = nova();
  inicio.titulo('Apresentação');
  inicio.texto(material.apresentacao, { depois: 14 });
  inicio.texto('São doze lições, cada uma com três páginas: estudo, aplicação e reflexão. Leia o texto bíblico indicado antes do encontro, responda às perguntas e leve suas dúvidas para a aula.', { depois: 14 });
  inicio.subtitulo('Minhas expectativas para este curso');
  inicio.pautas(16);

  material.licoes.forEach((licao, i) => paginasDaLicao(nova, i + 1, licao, f));

  const fim = nova();
  fim.titulo('Conclusão');
  fim.texto(`Você chegou ao fim do estudo de ${material.curso}. Releia suas anotações, reconheça o que aprendeu e escolha um próximo passo.`, { depois: 14 });
  fim.subtitulo('Meu compromisso a partir deste curso');
  fim.pautas(18);

  documento.getPages().forEach((pagina, i) => {
    if (i) pagina.drawText(`${material.curso}  |  página ${i + 1} de ${PAGINAS}`, { x: MARGEM, y: 40, size: 9, font: f.normal, color: CINZA });
  });
  if (documento.getPageCount() !== PAGINAS) throw new Error(`A apostila de ${material.curso} ficou com ${documento.getPageCount()} páginas`);
  return Buffer.from(await documento.save());
}

const busca = (assunto: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(assunto)}`;

interface Item {
  titulo: string;
  tipo: 'TEXTO' | 'ARQUIVO' | 'VIDEO' | 'EXERCICIO';
  texto?: string;
  link?: string;
  arquivo?: () => Promise<{ nome: string; dados: Buffer }>;
}

function itens(material: MaterialDoCurso): Item[] {
  const { curso, licoes } = material;
  const plano = licoes.map(([titulo, referencia], i) => `${i + 1}. ${titulo} (${referencia})`).join('\n');
  const roteiro = licoes.map(([titulo, referencia, , , desafio], i) => `Lição ${i + 1} - ${titulo}\nLeitura: ${referencia}\nDesafio: ${desafio}\n`).join('\n');
  return [
    { titulo: '01. Boas-vindas', tipo: 'TEXTO', texto: `Bem-vindo(a) ao curso ${curso}! ${material.apresentacao} (Texto fictício.)` },
    { titulo: '02. Plano de aulas', tipo: 'TEXTO', texto: plano },
    { titulo: `03. Apostila de ${curso} (40 páginas)`, tipo: 'ARQUIVO', arquivo: async () => ({ nome: `Apostila - ${curso}.pdf`, dados: await gerarApostila(material) }) },
    { titulo: '04. Roteiro de leituras', tipo: 'ARQUIVO', arquivo: async () => ({ nome: `Roteiro de leituras - ${curso}.txt`, dados: Buffer.from(`﻿${curso}\r\n\r\n${roteiro.replaceAll('\n', '\r\n')}`) }) },
    ...material.videos.map(([titulo, assunto], i): Item => ({
      titulo: `0${5 + i}. Vídeos: ${titulo}`, tipo: 'VIDEO', link: busca(assunto),
      texto: `Busca no YouTube sobre "${titulo}". Escolha o vídeo conforme a orientação do professor.`,
    })),
    { titulo: '09. Exercício: reflexão', tipo: 'EXERCICIO', texto: `Leia ${licoes[0][1]} e responda: o que o texto ensina sobre "${licoes[0][0]}"? Dê um exemplo prático.` },
    { titulo: '10. Exercício: pesquisa em vídeo', tipo: 'EXERCICIO', texto: `Assista a um vídeo sobre ${curso} e anote três aprendizados e uma dúvida.`, link: busca(`${curso} estudo cristão`) },
    {
      titulo: '11. Exercício: avaliação final', tipo: 'EXERCICIO', texto: 'Responda às questões do arquivo e entregue ao professor.',
      arquivo: async () => ({
        nome: `Avaliação - ${curso}.txt`,
        dados: Buffer.from(`﻿AVALIAÇÃO - ${curso}\r\n\r\nNome: ______________________________\r\n\r\n${licoes.map(([titulo], i) => `${i + 1}) Explique com suas palavras a lição "${titulo}".\r\n\r\n\r\n`).join('')}`),
      }),
    },
  ];
}

async function semear() {
  if (process.env.NODE_ENV !== 'development') throw new Error('Os dados fictícios só podem ser criados em desenvolvimento');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  try {
    const prisma = app.get(PrismaService);
    const conteudos = app.get(ConteudoRepository, { strict: false });
    const armazenamento = app.get(ArmazenamentoService, { strict: false });
    const secretaria = await prisma.usuario.findFirst({ where: { ehSecretaria: true } });
    if (!secretaria) throw new Error('Crie antes o usuário da secretaria: npm run db:seed');
    const criados = { turmas: 0, conteudos: 0, recados: 0 };

    for (const material of MATERIAIS) {
      const turmas = await prisma.turma.findMany({ where: { curso: { nome: maiusculas(material.curso) } } });
      for (const turma of turmas) {
        criados.turmas++;
        const existentes = new Set((await conteudos.daTurma(turma.id)).map((c) => c.titulo));
        for (const item of itens(material)) {
          const titulo = maiusculas(item.titulo);
          if (existentes.has(titulo)) continue;
          const enviado = await item.arquivo?.();
          const arquivo = enviado
            ? { nomeOriginal: enviado.nome, tipo: tipoDoArquivo(enviado.nome)!, tamanho: enviado.dados.length, chave: await armazenamento.salvar(enviado.dados) }
            : null;
          const texto = item.texto ? maiusculas(item.texto) : null;
          await conteudos.criar(turma.id, { titulo, tipo: item.tipo, texto, link: item.link ?? null }, arquivo, secretaria.id);
          criados.conteudos++;
        }
        for (const [titulo, mensagem] of [
          ['Material disponível', `A apostila, os vídeos e os exercícios de ${material.curso} já estão na turma. (Recado fictício.)`],
          ['Avaliação final', 'Entreguem a avaliação final ao professor até a última aula. (Recado fictício.)'],
        ]) {
          if (await prisma.recado.findFirst({ where: { turmaId: turma.id, titulo: maiusculas(titulo) } })) continue;
          await prisma.recado.create({ data: { turmaId: turma.id, autorId: secretaria.id, titulo: maiusculas(titulo), mensagem: maiusculas(mensagem) } });
          criados.recados++;
        }
      }
    }
    console.log('Conteúdo fictício criado:', criados);
  } finally {
    await app.close();
  }
}

semear().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
