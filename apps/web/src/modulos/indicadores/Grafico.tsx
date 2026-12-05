import type { ReactNode } from 'react';
import { Cartao } from '../../componentes/ui';

export function Grafico({ titulo, legenda, vazio, children }: { titulo: string; legenda: string; vazio: string; children: ReactNode[] }) {
  return (
    <Cartao como="section" className="p-4 print:break-inside-avoid">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="mb-3 text-sm text-slate-500">{legenda}</p>
      {children.length ? <ul className="flex flex-col gap-1">{children}</ul> : <p className="text-slate-500">{vazio}</p>}
    </Cartao>
  );
}
