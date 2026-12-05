import { Aviso } from '../../componentes/ui';
import { CartaoRecado } from './CartaoRecado';
import { NovoRecado } from './NovoRecado';
import { useRecados } from './useRecados';

export function Recados({ turmaId, gestor }: { turmaId: string; gestor: boolean }) {
  const { dados, erro, falha, ocupado, reenviar, excluir, publicado } = useRecados(turmaId);

  return (
    <section className="flex flex-col gap-3">
      {gestor && <NovoRecado turmaId={turmaId} publicado={publicado} />}
      <Aviso erro={erro || falha} />
      {dados?.length === 0 && <p className="text-slate-500">Nenhum recado nesta turma.</p>}
      {dados?.map((r) => (
        <CartaoRecado key={r.id} turmaId={turmaId} recado={r}
          gestao={gestor ? { ocupado, reenviar: () => reenviar(r), excluir: () => excluir(r) } : undefined} />
      ))}
    </section>
  );
}
