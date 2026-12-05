export type Tema = 'claro' | 'escuro';
const CHAVE = 'tema';

export const temaGuardado = (): Tema => (localStorage.getItem(CHAVE) === 'escuro' ? 'escuro' : 'claro');

function aplicar(tema: Tema) {
  document.documentElement.classList.toggle('escuro', tema === 'escuro');
  // Cor da barra do navegador no celular.
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', tema === 'escuro' ? '#000000' : '#172554');
}

export function guardarTema(tema: Tema) {
  localStorage.setItem(CHAVE, tema);
  aplicar(tema);
}

// Aplica já na carga do sistema, antes de desenhar as telas.
aplicar(temaGuardado());
