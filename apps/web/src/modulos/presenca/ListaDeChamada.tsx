import type { AlunoChamado } from './useChamada';

interface Props {
  alunos: AlunoChamado[];
  aulas: number;
  editavel: boolean;
  marcados: Set<string>;
  marcar: (matriculaId: string) => void;
}

export function ListaDeChamada({ alunos, aulas, editavel, marcados, marcar }: Props) {
  return (
    <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
      {alunos.map((a) => (
        <li key={a.matriculaId}>
          <label className="flex items-center gap-3 p-3">
            {editavel && <input type="checkbox" className="size-6" checked={marcados.has(a.matriculaId)} onChange={() => marcar(a.matriculaId)} />}
            <span className="flex-1">{a.nome}</span>
            <span className={`text-sm ${aulas && !a.atingiuMinimo ? 'text-red-700' : 'text-slate-600'}`}>
              {a.presencas}/{aulas} · {a.percentual}%
            </span>
          </label>
        </li>
      ))}
      {!alunos.length && <li className="p-3 text-slate-500">Nenhum aluno matriculado.</li>}
    </ul>
  );
}
