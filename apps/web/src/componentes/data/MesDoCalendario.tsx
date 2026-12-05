import { useState } from 'react';
import { hoje } from '../../utils/datas';
import { Botao } from '../ui';
import { DiasDoMes } from './DiasDoMes';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SETA = 'size-8 shrink-0 rounded border border-slate-300 text-blue-900 hover:bg-blue-50';
const LISTA = 'rounded border border-slate-300 bg-white px-1 py-1 text-sm font-medium';

export interface PropsMes {
  /** Datas em "AAAA-MM-DD". */
  valor: string;
  max?: string;
  escolher: (iso: string) => void;
}

/** Navegação por mês e ano, com os dias e os atalhos Limpar e Hoje. */
export function MesDoCalendario({ valor, max, escolher }: PropsMes) {
  const atual = hoje();
  const partida = valor || (max && max < atual ? max : atual);
  const [ano, setAno] = useState(Number(partida.slice(0, 4)));
  const [mes, setMes] = useState(Number(partida.slice(5, 7)) - 1);

  const ultimoAno = Math.max(max ? Number(max.slice(0, 4)) : Number(atual.slice(0, 4)) + 5, ano);
  const anos = Array.from({ length: ultimoAno - 1899 }, (_, i) => ultimoAno - i);

  function andar(passo: number) {
    const novo = new Date(Date.UTC(ano, mes + passo, 1));
    setAno(novo.getUTCFullYear());
    setMes(novo.getUTCMonth());
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex items-center justify-between gap-1">
        <button type="button" aria-label="Mês anterior" className={SETA} onClick={() => andar(-1)}>‹</button>
        <select aria-label="Mês" className={`${LISTA} min-w-0 flex-1`} value={mes} onChange={(e) => setMes(Number(e.target.value))}>
          {MESES.map((nome, i) => <option key={nome} value={i}>{nome}</option>)}
        </select>
        <select aria-label="Ano" className={LISTA} value={ano} onChange={(e) => setAno(Number(e.target.value))}>
          {anos.map((a) => <option key={a}>{a}</option>)}
        </select>
        <button type="button" aria-label="Próximo mês" className={SETA} onClick={() => andar(1)}>›</button>
      </div>
      <DiasDoMes ano={ano} mes={mes} valor={valor} max={max} escolher={escolher} />
      <div className="flex justify-between">
        <Botao variante="ligacao" type="button" onClick={() => escolher('')}>Limpar</Botao>
        <Botao variante="ligacao" type="button" className="disabled:opacity-40" disabled={!!max && atual > max} onClick={() => escolher(atual)}>Hoje</Botao>
      </div>
    </div>
  );
}
