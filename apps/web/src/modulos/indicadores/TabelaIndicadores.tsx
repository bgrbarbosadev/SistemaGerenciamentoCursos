import type { Ref } from 'react';
import type { Indicadores as Dados } from '../../tipos';

export function TabelaIndicadores({ cursos, ref }: { cursos: Dados['porCurso']; ref: Ref<HTMLDetailsElement> }) {
  return (
    <details ref={ref} className="rounded-md border border-slate-200 bg-white p-3 print:break-inside-avoid">
      <summary className="cursor-pointer font-medium">Ver os números em tabela</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr><th className="py-1 pr-3">Curso</th><th className="px-2 py-1">Alunos</th><th className="px-2 py-1">Frequência</th><th className="px-2 py-1">Mínimo</th></tr>
          </thead>
          <tbody>
            {cursos.map((c) => (
              <tr key={c.id} className="even:bg-slate-100">
                <td className="py-1 pr-3">{c.nome}</td>
                <td className="px-2 py-1 tabular-nums">{c.matriculados}</td>
                <td className="px-2 py-1 tabular-nums">{c.frequencia === null ? '–' : `${c.frequencia}%`}</td>
                <td className="px-2 py-1 tabular-nums">{c.frequenciaMinima}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
