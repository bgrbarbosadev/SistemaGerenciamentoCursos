interface Props {
  rotulo: string;
  valor: string;
  /** De 0 a 100. */
  largura: number;
  dica: string;
  minimo?: number;
  alerta?: boolean;
}

/** Barra horizontal: o nome fica acima no celular e ao lado no computador. */
export function Barra({ rotulo, valor, largura, dica, minimo, alerta }: Props) {
  return (
    <li title={dica} className="grid items-center gap-x-3 rounded px-1 py-1.5 hover:bg-slate-100 sm:grid-cols-[14rem_1fr]">
      <span className="text-sm">{rotulo}</span>
      <span className="flex items-center gap-3">
        <span className="relative h-4 flex-1 border-l border-slate-400" aria-hidden="true">
          <span className="barra-serie block h-full rounded-r bg-[#2a78d6]" style={{ width: `${largura}%` }} />
          {minimo !== undefined && <span className="absolute -top-1 h-6 w-0.5 bg-slate-800" style={{ left: `${minimo}%` }} />}
        </span>
        <span className="w-24 text-sm tabular-nums">
          <span className="font-semibold">{valor}</span>
          {minimo !== undefined && <span className="block text-xs text-slate-500">{alerta ? <span className="font-medium text-red-700">▼ abaixo de {minimo}%</span> : `mínimo ${minimo}%`}</span>}
        </span>
      </span>
    </li>
  );
}
