import { RefObject, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const agora = () => new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

/**
 * Dia e hora exibidos no painel. Na impressão (botão ou Ctrl+P), a hora é a do momento
 * e a tabela de números sai aberta.
 */
export function useMomento(tabela: RefObject<HTMLDetailsElement | null>) {
  const [momento, setMomento] = useState(agora);

  useEffect(() => {
    const relogio = setInterval(() => setMomento(agora()), 10_000);
    let estavaAberta = false;
    const antes = () => {
      flushSync(() => setMomento(agora()));
      if (!tabela.current) return;
      estavaAberta = tabela.current.open;
      tabela.current.open = true;
    };
    const depois = () => {
      if (tabela.current) tabela.current.open = estavaAberta;
    };
    window.addEventListener('beforeprint', antes);
    window.addEventListener('afterprint', depois);
    return () => {
      clearInterval(relogio);
      window.removeEventListener('beforeprint', antes);
      window.removeEventListener('afterprint', depois);
    };
  }, [tabela]);

  return momento;
}
