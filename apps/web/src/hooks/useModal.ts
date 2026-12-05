import { SyntheticEvent, useEffect, useRef } from 'react';

/** Liga um <dialog> como janela modal enquanto o componente existir. Esc chama `fechar`. */
export function useModal(fechar: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const elemento = ref.current!;
    if (!elemento.open) elemento.showModal();
    return () => elemento.close();
  }, []);

  return {
    ref,
    onCancel: (evento: SyntheticEvent) => {
      evento.preventDefault();
      fechar();
    },
  };
}
