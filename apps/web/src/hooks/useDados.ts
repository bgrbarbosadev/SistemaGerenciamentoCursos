import { useCallback, useEffect, useState } from 'react';
import { api } from '../servicos/api';

/** Carrega um recurso. Com caminho nulo (registro novo), não busca nada. */
export function useDados<T>(caminho: string | null) {
  const [dados, setDados] = useState<T>();
  const [erro, setErro] = useState('');

  const recarregar = useCallback(async () => {
    if (!caminho) return;
    try {
      setDados(await api<T>(caminho));
      setErro('');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Falha ao carregar');
    }
  }, [caminho]);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  return { dados, erro, recarregar };
}
