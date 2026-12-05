/** Telefone do Brasil: (24) 3333-4444 ou (24) 98888-4444. Aceita colar com ou sem o +55. */
export function mascaraTelefone(valor: string): string {
  let d = valor.replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  const corte = d.length > 10 ? 7 : 6;
  const resto = d.length > corte ? `-${d.slice(corte)}` : '';
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${resto}`;
}

/** Aplica a máscara enquanto se digita, mantendo o cursor ao corrigir no meio do número. */
export function mascararCampo(campo: HTMLInputElement, mascara: (valor: string) => string) {
  const cursor = campo.selectionStart ?? campo.value.length;
  const noFim = cursor >= campo.value.length;
  const digitosAntes = campo.value.slice(0, cursor).replace(/\D/g, '').length;
  campo.value = mascara(campo.value);
  if (noFim) return;
  let posicao = 0;
  for (let vistos = 0; posicao < campo.value.length && vistos < digitosAntes; posicao++) {
    if (/\d/.test(campo.value[posicao])) vistos++;
  }
  campo.setSelectionRange(posicao, posicao);
}
