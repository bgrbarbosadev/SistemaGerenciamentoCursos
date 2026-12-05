import { FormEvent, useState } from 'react';

export function useEnvio(acao: (campos: Record<string, string>, formulario: FormData) => Promise<void>) {
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const botao = (evento.nativeEvent as SubmitEvent).submitter;
    const formulario = new FormData(evento.currentTarget, botao);
    const campos = Object.fromEntries(formulario) as Record<string, string>;
    setErro('');
    setEnviando(true);
    try {
      await acao(campos, formulario);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Falha inesperada');
    } finally {
      setEnviando(false);
    }
  }

  return { erro, enviando, enviar };
}
