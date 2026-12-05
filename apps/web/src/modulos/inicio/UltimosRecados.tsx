import { Link } from 'react-router';
import { Cartao } from '../../componentes/ui';
import type { Recado } from '../../tipos';
import { diaDoRecado } from '../recados/textos';

export function UltimosRecados({ recados }: { recados: (Recado & { cursoNome: string })[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">Últimos recados</h2>
      {recados.map((r) => (
        <Cartao como="article" key={r.id} className="p-3">
          <p className="text-sm text-slate-500">
            <Link className="ligacao" to={`/minhas-turmas/${r.turmaId}`}>{r.cursoNome}</Link> · {diaDoRecado(r)}
          </p>
          <h3 className="font-medium">{r.titulo}</h3>
          <p className="whitespace-pre-wrap break-words">{r.mensagem}</p>
        </Cartao>
      ))}
    </section>
  );
}
