import { dataBr } from '../../utils/datas';
import type { AulaLancada } from './useChamada';

export function AulasRegistradas({ aulas, editavel, escolher }: { aulas: AulaLancada[]; editavel: boolean; escolher: (data: string) => void }) {
  return (
    <>
      <h3 className="font-semibold">Aulas registradas</h3>
      <ul className="flex flex-wrap gap-2">
        {aulas.map((a) => (
          <li key={a.data}>
            <button className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm" onClick={() => escolher(a.data)} disabled={!editavel}>
              {dataBr(a.data)} ({a.presentes.length})
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
