import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function Lista({ vazia, children }: { vazia: boolean; children: ReactNode }) {
  if (vazia) return <p className="text-slate-500">Nenhum registro.</p>;
  return <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">{children}</ul>;
}

export function Item({ para, titulo, detalhe, etiqueta }: { para: string; titulo: string; detalhe: string; etiqueta?: string }) {
  return (
    <li>
      <Link to={para} className="flex items-center justify-between gap-3 p-3 hover:bg-slate-50">
        <span className="min-w-0">
          <span className="block font-medium">{titulo}</span>
          <span className="block truncate text-sm text-slate-500">{detalhe}</span>
        </span>
        {etiqueta && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs">{etiqueta}</span>}
      </Link>
    </li>
  );
}
