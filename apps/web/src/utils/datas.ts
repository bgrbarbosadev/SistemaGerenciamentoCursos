/** "AAAA-MM-DD" (como os dados trafegam) para "DD/MM/AAAA" (como as pessoas leem). */
export const dataBr = (iso: string) => iso.split('-').reverse().join('/');

/** Insere as barras enquanto se digita. */
export const mascaraData = (valor: string) => {
  const d = valor.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/');
};

/** "DD/MM/AAAA" para "AAAA-MM-DD"; vazio se estiver incompleta ou não existir no calendário. */
export function dataIso(texto: string): string {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!partes) return '';
  const [, dia, mes, ano] = partes;
  const data = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)));
  const iso = `${ano}-${mes}-${dia}`;
  return Number(ano) >= 1900 && data.toISOString().startsWith(iso) ? iso : '';
}

/** Data de hoje no fuso do aparelho, como "AAAA-MM-DD". */
export const hoje = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
