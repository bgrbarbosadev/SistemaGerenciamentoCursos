import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Contato } from '../../tipos';
import { CartaoContato } from './CartaoContato';

export function Contatos({ turmaId }: { turmaId: string }) {
  const { dados, erro } = useDados<Contato[]>(`/minhas-turmas/${turmaId}/alunos`);
  return (
    <>
      <Aviso erro={erro} />
      {dados?.length === 0 && <p className="text-slate-500">Nenhum aluno matriculado.</p>}
      <ul className="flex flex-col gap-2">
        {dados?.map((a) => <CartaoContato key={a.id} contato={a} />)}
      </ul>
    </>
  );
}
