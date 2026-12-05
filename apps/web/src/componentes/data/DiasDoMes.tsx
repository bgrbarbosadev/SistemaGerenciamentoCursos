import { dataBr, hoje } from '../../utils/datas';

const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const paraIso = (data: Date) => data.toISOString().slice(0, 10);

interface Props {
  ano: number;
  mes: number;
  valor: string;
  max?: string;
  escolher: (iso: string) => void;
}

export function DiasDoMes({ ano, mes, valor, max, escolher }: Props) {
  const atual = hoje();
  const inicio = 1 - new Date(Date.UTC(ano, mes, 1)).getUTCDay();
  const dias = Array.from({ length: 42 }, (_, i) => new Date(Date.UTC(ano, mes, inicio + i)));

  return (
    <div className="grid grid-cols-7 gap-0.5 text-center">
      {SEMANA.map((d) => <span key={d} className="py-1 text-xs font-semibold text-slate-500">{d}</span>)}
      {dias.map((dia) => {
        const iso = paraIso(dia);
        const escolhido = iso === valor;
        return (
          <button key={iso} type="button" data-dia={iso} aria-label={dataBr(iso)} aria-pressed={escolhido} disabled={!!max && iso > max}
            onClick={() => escolher(iso)}
            className={`h-8 rounded disabled:cursor-default disabled:opacity-30 ${escolhido ? 'bg-blue-900 font-semibold text-white' : `enabled:hover:bg-blue-50 ${dia.getUTCMonth() === mes ? '' : 'text-slate-400'} ${iso === atual ? 'border border-blue-900 font-semibold' : ''}`}`}>
            {dia.getUTCDate()}
          </button>
        );
      })}
    </div>
  );
}
