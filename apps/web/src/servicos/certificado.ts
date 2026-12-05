import type { Acao } from '../componentes/grade';

export const enderecoCertificado = (matriculaId: string) => `/api/certificados/${matriculaId}/pdf`;

let quadro: HTMLIFrameElement | undefined;
let endereco = '';

/** Abre a janela de impressão já com o certificado. */
export async function imprimirCertificado(matriculaId: string) {
  const resposta = await fetch(enderecoCertificado(matriculaId));
  if (!resposta.ok) throw new Error('Não foi possível gerar o certificado');
  quadro?.remove();
  URL.revokeObjectURL(endereco);
  endereco = URL.createObjectURL(await resposta.blob());

  // Navegadores sem leitor de PDF próprio (a maioria dos celulares) não imprimem daqui: o arquivo é aberto.
  if (navigator.pdfViewerEnabled === false) {
    window.location.assign(endereco);
    return;
  }
  const novo = document.createElement('iframe');
  novo.dataset.impressao = matriculaId;
  novo.title = 'Certificado para impressão';
  // Fora da tela, mas desenhado: um quadro escondido imprime em branco.
  novo.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:600px;border:0';
  novo.onload = () => {
    novo.contentWindow?.focus();
    novo.contentWindow?.print();
  };
  novo.src = endereco;
  document.body.append(novo);
  quadro = novo;
}

/** Botão de certificado da coluna Ações. `motivo` explica por que está desativado (vazio: liberado). */
export function acaoImprimirCertificado<T>(matriculaId: (item: T) => string, motivo: (item: T) => string = () => ''): Acao<T> {
  return {
    rotulo: 'Imprimir certificado',
    estilo: 'principal',
    nome: 'imprimir',
    desativada: (item) => !!motivo(item),
    dica: motivo,
    executar: (item) => imprimirCertificado(matriculaId(item)),
  };
}
