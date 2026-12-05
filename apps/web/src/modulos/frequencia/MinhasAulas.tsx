import type { MinhaFrequencia } from '../../tipos';
import { dataBr } from '../../utils/datas';

export function MinhasAulas({ aulas }: { aulas: MinhaFrequencia['aulas'] }) {
  return (
    <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
      {aulas.map((a) => (
        <li key={a.data} className="flex justify-between p-3">
          <span>{dataBr(a.data)}</span>
          <span className={a.presente ? 'text-green-800' : 'text-red-700'}>{a.presente ? 'Presente' : 'Falta'}</span>
        </li>
      ))}
      {!aulas.length && <li className="p-3 text-slate-500">Ainda não há aulas registradas.</li>}
    </ul>
  );
}
