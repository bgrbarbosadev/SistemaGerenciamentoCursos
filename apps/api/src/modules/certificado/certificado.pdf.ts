import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import type { Assinatura } from './certificado.assinaturas';
import type { CertificadoRespostaDto } from './dtos/certificado-resposta.dto';

/**
 * Modelo GENÉRICO (equivale a docs/modelo-certificado.html).
 * Para o modelo definitivo da igreja, altere somente este arquivo.
 */
const ESCOLA = 'ESCOLA DE CAPACITAÇÃO MINISTERIAL';

const LARGURA = 841.89;
const ALTURA = 595.28;
const AZUL = rgb(0.12, 0.16, 0.27);
const DOURADO = rgb(0.66, 0.53, 0.29);
const CINZA = rgb(0.45, 0.45, 0.45);
const TINTA = rgb(0.05, 0.15, 0.45);
/** Rabisco sem nome, usado enquanto a imagem da assinatura verdadeira não é fornecida. */
const TRACO_EXEMPLO = 'M0 22 C10 -4 22 -2 18 16 S6 40 24 22 S40 4 42 20 S50 30 60 14 S72 8 70 22 S86 26 96 12 S104 26 118 18 L150 14';

/** As fontes padrão do PDF não têm todos os caracteres; os ausentes são removidos. */
function legivel(texto: string, fonte: PDFFont): string {
  return [...texto.normalize('NFC')]
    .filter((letra) => {
      try {
        fonte.encodeText(letra);
        return true;
      } catch {
        return false;
      }
    })
    .join('');
}

/** Centraliza o texto, reduzindo a letra se ele não couber na largura. */
function centralizar(pagina: PDFPage, texto: string, y: number, fonte: PDFFont, tamanho: number, cor = AZUL) {
  const limpo = legivel(texto, fonte);
  const corpo = Math.min(tamanho, (tamanho * (LARGURA - 130)) / fonte.widthOfTextAtSize(limpo, tamanho));
  pagina.drawText(limpo, { x: (LARGURA - fonte.widthOfTextAtSize(limpo, corpo)) / 2, y, size: corpo, font: fonte, color: cor });
}

export async function gerarCertificado(dados: CertificadoRespostaDto, assinaturas: Assinatura[]): Promise<Uint8Array> {
  const documento = await PDFDocument.create();
  documento.setTitle(`Certificado - ${dados.nomeCurso}`);
  const pagina = documento.addPage([LARGURA, ALTURA]);
  const normal = await documento.embedFont(StandardFonts.TimesRoman);
  const negrito = await documento.embedFont(StandardFonts.TimesRomanBold);
  const italico = await documento.embedFont(StandardFonts.TimesRomanItalic);

  pagina.drawRectangle({ x: 28, y: 28, width: LARGURA - 56, height: ALTURA - 56, borderColor: AZUL, borderWidth: 4 });
  pagina.drawRectangle({ x: 39, y: 39, width: LARGURA - 78, height: ALTURA - 78, borderColor: DOURADO, borderWidth: 1 });

  centralizar(pagina, ESCOLA, 480, normal, 17);
  centralizar(pagina, 'C E R T I F I C A D O', 405, normal, 40, DOURADO);
  centralizar(pagina, 'Certificamos que', 335, normal, 17);
  centralizar(pagina, dados.nomeAluno, 288, italico, 34);
  centralizar(pagina, 'concluiu o curso', 245, normal, 17);
  centralizar(pagina, dados.nomeCurso, 215, negrito, 22);
  centralizar(pagina, `turma ${dados.turma}, em ${dados.dataConclusao}.`, 185, normal, 17);

  const escrever = (texto: string, centro: number, y: number, tamanho: number, fonte = normal, cor = AZUL) => {
    const limpo = legivel(texto, fonte);
    pagina.drawText(limpo, { x: centro - fonte.widthOfTextAtSize(limpo, tamanho) / 2, y, size: tamanho, font: fonte, color: cor });
  };
  for (const [i, { cargo, nome, imagem }] of assinaturas.entries()) {
    const centro = LARGURA * (i === 0 ? 0.3 : 0.7);
    if (imagem) {
      const figura = imagem.tipo === 'png' ? await documento.embedPng(imagem.dados) : await documento.embedJpg(imagem.dados);
      const { width, height } = figura.scaleToFit(200, 58);
      pagina.drawImage(figura, { x: centro - width / 2, y: 110, width, height });
    } else {
      pagina.drawSvgPath(TRACO_EXEMPLO, { x: centro - 75, y: 148, borderColor: TINTA, borderWidth: 1.4 });
      escrever('assinatura de exemplo', centro, 156, 8, italico, CINZA);
    }
    pagina.drawLine({ start: { x: centro - 105, y: 108 }, end: { x: centro + 105, y: 108 }, thickness: 0.8, color: AZUL });
    if (nome) escrever(nome, centro, 93, 12, negrito);
    escrever(cargo, centro, nome ? 79 : 91, nome ? 11 : 12);
  }

  return documento.save();
}
