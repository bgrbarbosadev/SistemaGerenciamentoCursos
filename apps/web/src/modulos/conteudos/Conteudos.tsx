import { useState } from 'react';
import { Aviso, Botao } from '../../componentes/ui';
import { useAcao } from '../../hooks/useAcao';
import { useDados } from '../../hooks/useDados';
import type { Conteudo } from '../../tipos';
import { CartaoConteudo } from './CartaoConteudo';
import { CopiarConteudo } from './CopiarConteudo';
import { excluirConteudo } from './excluirConteudo';
import { FormularioConteudo } from './FormularioConteudo';

/** Pasta de conteúdo da turma. `editavel` só muda a tela; a permissão é conferida no servidor. */
export function Conteudos({ turmaId, editavel }: { turmaId: string; editavel: boolean }) {
  const { dados, erro, recarregar } = useDados<Conteudo[]>(`/turmas/${turmaId}/conteudos`);
  const [emEdicao, setEmEdicao] = useState<string>();
  const { falha, executar } = useAcao('Falha ao excluir');

  const excluir = (c: Conteudo) =>
    executar(async () => {
      if (await excluirConteudo(c)) await recarregar();
    });

  const cancelar = () => setEmEdicao(undefined);
  const concluir = async () => {
    cancelar();
    await recarregar();
  };

  return (
    <section className="flex flex-col gap-3">
      <Aviso erro={erro || falha} />
      {editavel && (
        <>
          {emEdicao === 'novo' ? (
            <FormularioConteudo turmaId={turmaId} concluir={concluir} cancelar={cancelar} />
          ) : (
            <Botao onClick={() => setEmEdicao('novo')}>Adicionar conteúdo</Botao>
          )}
          <CopiarConteudo turmaId={turmaId} copiado={recarregar} />
        </>
      )}
      {dados?.length === 0 && <p className="text-slate-500">Ainda não há conteúdo nesta turma.</p>}
      {dados?.map((c) =>
        emEdicao === c.id ? (
          <FormularioConteudo key={c.id} turmaId={turmaId} conteudo={c} concluir={concluir} cancelar={cancelar} />
        ) : (
          <CartaoConteudo key={c.id} conteudo={c} acoes={editavel ? { editar: () => setEmEdicao(c.id), excluir: () => excluir(c) } : undefined} />
        ),
      )}
    </section>
  );
}
