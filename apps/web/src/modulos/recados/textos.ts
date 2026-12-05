import type { Recado } from '../../tipos';

export const diaDoRecado = (r: Recado) => new Date(r.data).toLocaleDateString('pt-BR');

export const situacaoDosEmails = (r: Recado) => (r.emails?.total ? `${r.emails.enviados} de ${r.emails.total} enviado(s)` : 'Sem e-mail');

export const resumoDaPublicacao = (r: Recado) => {
  if (!r.emails?.total) return 'Recado publicado.';
  const { enviados, total, pendentes } = r.emails;
  return `Recado publicado. ${enviados} de ${total} e-mail(s) enviado(s)${pendentes ? '; há pendências para reenviar' : ''}.`;
};
