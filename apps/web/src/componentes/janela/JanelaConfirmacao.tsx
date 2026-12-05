import { useEffect, useRef } from 'react';
import { useModal } from '../../hooks/useModal';
import type { Pedido } from '../../servicos/confirmar';

export function JanelaConfirmacao({ titulo, mensagem, acao, cancelar = 'Cancelar', perigo, responder }: Pedido) {
  // showModal prende o foco na janela, que volta ao lugar anterior quando ela fecha.
  const modal = useModal(() => responder(false));
  const principal = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!perigo) principal.current!.focus();
  }, [perigo]);

  return (
    <dialog {...modal} aria-labelledby="confirmacao-titulo" aria-describedby="confirmacao-mensagem"
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/60">
      <div className="flex gap-4 p-5">
        <span aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xl font-bold ${perigo ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-900'}`}>
          {perigo ? '!' : cancelar === null ? '✓' : '?'}
        </span>
        <div className="min-w-0">
          <h2 id="confirmacao-titulo" className="text-lg font-semibold">{titulo}</h2>
          <p id="confirmacao-mensagem" className="mt-1 break-words text-slate-600">{mensagem}</p>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:justify-end">
        {cancelar !== null && (
          <button type="button" data-resposta="nao" onClick={() => responder(false)}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-100">
            {cancelar}
          </button>
        )}
        <button ref={principal} type="button" data-resposta="sim" onClick={() => responder(true)}
          className={`rounded-md px-4 py-2 font-medium text-white ${perigo ? 'bg-red-700 hover:bg-red-800' : 'bg-blue-900 hover:bg-blue-950'}`}>
          {acao}
        </button>
      </div>
    </dialog>
  );
}
