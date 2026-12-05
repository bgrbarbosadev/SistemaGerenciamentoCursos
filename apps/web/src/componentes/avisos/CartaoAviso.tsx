import { useEffect } from 'react';
import type { Aviso } from '../../servicos/avisar';

export function CartaoAviso({ aviso, fechar }: { aviso: Aviso; fechar: (id: number) => void }) {
  const sucesso = aviso.tipo === 'sucesso';

  useEffect(() => {
    const relogio = setTimeout(() => fechar(aviso.id), aviso.duracao);
    return () => clearTimeout(relogio);
    // O tempo conta uma única vez, a partir do aparecimento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div data-aviso={aviso.tipo} className="entrada-aviso pointer-events-auto w-full max-w-md overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
      <div className="flex items-start gap-3 p-3">
        <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${sucesso ? 'bg-green-600' : 'bg-amber-600'}`}>
          {sucesso ? '✓' : '!'}
        </span>
        <p className="min-w-0 flex-1 break-words text-sm text-slate-800">{aviso.texto}</p>
        <button type="button" aria-label="Fechar aviso" className="px-1 text-slate-400 hover:text-slate-700" onClick={() => fechar(aviso.id)}>✕</button>
      </div>
      {/* Barra que encolhe mostrando quanto tempo falta. */}
      <div aria-hidden="true" className={`barra-aviso h-1 ${sucesso ? 'bg-green-600' : 'bg-amber-600'}`} style={{ animationDuration: `${aviso.duracao}ms` }} />
    </div>
  );
}
