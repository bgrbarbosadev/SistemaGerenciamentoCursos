export const LARGURA = 288;
const ALTURA = 340;

/** Abre o calendário junto do botão, sem sair da tela. */
export function abrirCalendario(janela: HTMLElement, botao: HTMLElement) {
  const caixa = botao.getBoundingClientRect();
  const abaixo = caixa.bottom + 4;
  janela.style.left = `${Math.max(8, Math.min(caixa.right - LARGURA, window.innerWidth - LARGURA - 8))}px`;
  janela.style.top = `${abaixo + ALTURA <= window.innerHeight ? abaixo : Math.max(8, caixa.top - ALTURA - 4)}px`;
  janela.showPopover();
}
