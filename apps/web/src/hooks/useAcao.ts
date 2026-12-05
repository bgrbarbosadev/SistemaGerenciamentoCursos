import { useState } from 'react';

/** Executa uma ação guardando se está em andamento e a mensagem de falha. */
export function useAcao(mensagemPadrao = 'Falha inesperada') {
  const [falha, setFalha] = useState('');
  const [ocupado, setOcupado] = useState(false);

  /** Devolve true se a ação terminou sem erro. */
  async function executar(acao: () => Promise<unknown>) {
    setFalha('');
    setOcupado(true);
    try {
      await acao();
      return true;
    } catch (e) {
      setFalha(e instanceof Error ? e.message : mensagemPadrao);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  return { falha, ocupado, executar, limparFalha: () => setFalha('') };
}
