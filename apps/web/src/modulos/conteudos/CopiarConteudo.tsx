import { Aviso, Botao, Selecao } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import type { Turma } from '../../tipos';

export function CopiarConteudo({ turmaId, copiado }: { turmaId: string; copiado: () => Promise<void> }) {
  const origens = useDados<(Turma & { itens: number })[]>(`/turmas/${turmaId}/conteudos/origens`);
  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    const { copiados } = await api<{ copiados: number }>(`/turmas/${turmaId}/conteudos/copiar`, { origemTurmaId: campos.origem });
    avisar(copiados ? `${copiados} item(ns) copiado(s).` : 'Todo esse conteúdo já está nesta turma.');
    await copiado();
  });

  if (!origens.dados?.length) return null;
  return (
    <form onSubmit={enviar} className="flex flex-col gap-2 rounded-md border border-slate-200 bg-white p-3">
      <Selecao rotulo="Copiar conteúdo de outra turma" name="origem" defaultValue="" required>
        <option value="" disabled>Escolha</option>
        {origens.dados.map((t) => <option key={t.id} value={t.id}>{t.nome} ({t.itens} itens)</option>)}
      </Selecao>
      <Aviso erro={erro} />
      <Botao variante="secundario" disabled={enviando}>Copiar</Botao>
    </form>
  );
}
