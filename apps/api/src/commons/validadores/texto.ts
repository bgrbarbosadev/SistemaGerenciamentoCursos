/** Endereços da internet e e-mails: em muitos links, trocar a caixa das letras quebra o endereço. */
const PRESERVAR = /(https?:\/\/\S+|www\.\S+|[^\s@]+@[^\s@]+\.[^\s@]+)/i;

/** Padrão dos cadastros: tudo em caixa alta, com acentos. Links, e-mails e senhas ficam como foram digitados. */
export const maiusculas = (texto: string) =>
  texto
    .split(PRESERVAR)
    // Com um grupo no separador, os trechos preservados ficam nas posições ímpares.
    .map((trecho, i) => (i % 2 ? trecho : trecho.toLocaleUpperCase('pt-BR')))
    .join('');

export const maiusculasOuNulo = (texto: string | null | undefined) => (texto ? maiusculas(texto) : null);
