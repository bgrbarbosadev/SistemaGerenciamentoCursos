import { Botao } from '../../componentes/ui';
import { IconeImpressora } from './IconeImpressora';

export function BarraDoMomento({ momento, periodo }: { momento: string; periodo: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700" data-momento>
        <span aria-hidden="true">🕒 </span>Dados em <strong className="tabular-nums">{momento}</strong>
        <span className="hidden print:inline"> · Período: {periodo}</span>
      </p>
      <Botao type="button" className="flex w-auto items-center gap-2 print:hidden" onClick={() => window.print()}>
        <IconeImpressora />
        Imprimir / PDF
      </Botao>
    </div>
  );
}
