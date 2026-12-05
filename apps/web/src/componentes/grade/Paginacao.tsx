import { BotaoPagina } from './BotaoPagina';
import { TAMANHOS, usePaginacao } from './usePaginacao';

export function Paginacao({ total, inicio, pagina, paginas, porPagina, irPara, mudarTamanho }: ReturnType<typeof usePaginacao>['barra']) {
  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <label className="flex items-center gap-1.5">
        Por página
        <select className="rounded border border-slate-300 bg-white px-1 py-0.5" value={porPagina} onChange={(e) => mudarTamanho(Number(e.target.value))}>
          {TAMANHOS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <p>{total ? inicio + 1 : 0}–{Math.min(inicio + porPagina, total)} de {total}</p>
      <div className="flex items-center gap-1">
        <BotaoPagina rotulo="Primeira página" simbolo="«" destino={1} desligado={pagina === 1} irPara={irPara} />
        <BotaoPagina rotulo="Página anterior" simbolo="‹" destino={pagina - 1} desligado={pagina === 1} irPara={irPara} />
        <span className="px-1.5 tabular-nums">{pagina} / {paginas}</span>
        <BotaoPagina rotulo="Próxima página" simbolo="›" destino={pagina + 1} desligado={pagina === paginas} irPara={irPara} />
        <BotaoPagina rotulo="Última página" simbolo="»" destino={paginas} desligado={pagina === paginas} irPara={irPara} />
      </div>
    </nav>
  );
}
