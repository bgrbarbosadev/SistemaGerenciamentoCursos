import { Marcador } from '../../componentes/ui';
import type { Curso } from '../../tipos';

export function PreRequisitos({ cursos, escolhidos }: { cursos: Curso[]; escolhidos?: string[] }) {
  return (
    <fieldset className="flex flex-col gap-2 rounded-md border border-slate-200 p-3">
      <legend className="px-1 font-medium">Pré-requisitos (opcional)</legend>
      {cursos.map((c) => (
        <Marcador key={c.id} rotulo={c.nome} name="preRequisito" value={c.id} defaultChecked={escolhidos?.includes(c.id)} />
      ))}
    </fieldset>
  );
}
