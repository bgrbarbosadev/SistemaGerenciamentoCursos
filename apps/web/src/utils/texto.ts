/** Comparação de busca sem diferenciar maiúsculas e acentos. */
export const simplificar = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const maiusculas = (texto: string) => texto.toLocaleUpperCase('pt-BR');

export const tamanhoDeArquivo = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
