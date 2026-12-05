import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { enderecoCertificado } from '../../servicos/certificado';
import type { Matricula, Turma } from '../../tipos';
import { linkWhatsapp } from '../../utils/whatsapp';

export interface Resultado {
  enviados: number;
  falhas: string[];
}

export function informarEnvio({ enviados, falhas }: Resultado) {
  if (falhas.length) avisar(`${enviados} certificado(s) enviado(s). Falhou para: ${falhas.join(', ')}.`, 'atencao');
  else avisar(`${enviados} certificado(s) enviado(s) por e-mail.`);
}

export async function enviarPorEmail(m: Matricula) {
  informarEnvio(await api<Resultado>(`/certificados/${m.id}/enviar`, undefined, 'POST'));
}

/**
 * Pelo WhatsApp gratuito não é possível anexar o arquivo automaticamente: o PDF é baixado
 * e a conversa do aluno é aberta com a mensagem pronta.
 */
export function enviarPorWhatsapp(m: Matricula, turma: Turma) {
  const baixar = document.createElement('a');
  baixar.href = enderecoCertificado(m.id);
  baixar.download = '';
  baixar.click();
  const texto = `Olá, ${m.alunoNome}! Parabéns pela conclusão do curso ${turma.cursoNome} (${turma.nome}). Segue o seu certificado em anexo.`;
  window.open(linkWhatsapp(m.alunoTelefone, texto), '_blank', 'noopener,noreferrer');
}
