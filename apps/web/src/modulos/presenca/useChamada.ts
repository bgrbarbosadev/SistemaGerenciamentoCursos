import { useState } from 'react';
import { useAcao } from '../../hooks/useAcao';
import { useDados } from '../../hooks/useDados';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { ListaPresenca } from '../../tipos';
import { dataBr, hoje } from '../../utils/datas';

/** Estado da chamada de uma turma, por data. */
export function useChamada(turmaId: string) {
  const { dados, erro, recarregar } = useDados<ListaPresenca>(`/turmas/${turmaId}/presencas`);
  const [data, setData] = useState(hoje());
  // Marcações ainda não salvas; nulo significa "mostrar o que está gravado".
  const [rascunho, setRascunho] = useState<Set<string> | null>(null);
  const acao = useAcao('Falha ao salvar');

  const aula = dados?.aulas.find((a) => a.data === data);
  const marcados = rascunho ?? new Set(aula?.presentes);
  const chamados = dados?.alunos.filter((a) => a.situacao !== 'DESISTENTE') ?? [];

  function escolherData(nova: string) {
    setData(nova);
    setRascunho(null);
    acao.limparFalha();
  }

  function marcar(id: string) {
    const novo = new Set(marcados);
    if (!novo.delete(id)) novo.add(id);
    setRascunho(novo);
  }

  const gravar = (operacao: () => Promise<unknown>, sucesso: string) =>
    acao.executar(async () => {
      await operacao();
      await recarregar();
      setRascunho(null);
      avisar(sucesso);
    });

  const salvar = () =>
    gravar(() => api(`/turmas/${turmaId}/presencas/${data}`, { presentes: [...marcados] }, 'PUT'), `Presença de ${dataBr(data)} salva.`);

  const excluir = async (dia = data) => {
    if (await confirmar({ titulo: 'Excluir aula', mensagem: `A aula de ${dataBr(dia)} e as presenças registradas nela serão excluídas.`, acao: 'Excluir', perigo: true })) {
      await gravar(() => api(`/turmas/${turmaId}/presencas/${dia}`, undefined, 'DELETE'), 'Aula excluída.');
    }
  };

  return { dados, erro, data, escolherData, aula, marcados, chamados, marcar, salvar, excluir, falha: acao.falha, ocupado: acao.ocupado };
}

export type Chamada = ReturnType<typeof useChamada>;
export type AlunoChamado = Chamada['chamados'][number];
export type AulaLancada = NonNullable<Chamada['aula']>;
