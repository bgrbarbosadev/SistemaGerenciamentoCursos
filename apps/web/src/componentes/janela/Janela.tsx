import { ReactNode, useEffect } from 'react';
import { useModal } from '../../hooks/useModal';

/** Janela sobre a tela, para tarefas que não pedem uma página própria. Fecha no ✕ ou com Esc. */
interface Props {
  titulo: string;
  /** Muda quando a janela troca de conteúdo, para ele aparecer desde o começo. */
  vista?: string;
  fechar: () => void;
  children: ReactNode;
}

export function Janela({ titulo, vista, fechar, children }: Props) {
  const modal = useModal(fechar);

  useEffect(() => {
    modal.ref.current!.scrollTop = 0;
  }, [vista, modal.ref]);

  return (
    <dialog {...modal} aria-labelledby="janela-titulo"
      className="m-auto max-h-[92vh] w-[calc(100%-1rem)] max-w-4xl overflow-y-auto rounded-xl bg-slate-50 p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/60">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <h2 id="janela-titulo" className="text-lg font-semibold">{titulo}</h2>
        <button type="button" aria-label="Fechar janela" className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100" onClick={fechar}>✕</button>
      </div>
      <div className="flex flex-col gap-3 p-4">{children}</div>
    </dialog>
  );
}
