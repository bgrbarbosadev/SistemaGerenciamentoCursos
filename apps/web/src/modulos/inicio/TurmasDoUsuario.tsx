import { Item, Lista } from '../../componentes/ui';
import type { Turma } from '../../tipos';

export function TurmasDoUsuario({ titulo, turmas }: { titulo: string; turmas: Turma[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <Lista vazia={!turmas.length}>
        {turmas.map((t) => (
          <Item key={t.id} para={`/minhas-turmas/${t.id}`} titulo={t.cursoNome} detalhe={`${t.nome} · ${t.professorNome}`}
            etiqueta={t.situacao === 'ENCERRADA' ? 'Encerrada' : undefined} />
        ))}
      </Lista>
    </section>
  );
}
