import { Grade } from '../../componentes/grade';
import { Botao } from '../../componentes/ui';
import { dataBr } from '../../utils/datas';
import type { AulaLancada, Chamada } from './useChamada';

interface Props {
  chamada: Chamada;
  editavel: boolean;
  inserir: () => void;
  abrir: (data: string) => void;
}

export function ListasLancadas({ chamada: { dados, erro, chamados, excluir }, editavel, inserir, abrir }: Props) {
  const presentes = (a: AulaLancada) => chamados.filter((c) => a.presentes.includes(c.matriculaId)).length;
  const ausentes = (a: AulaLancada) => chamados.length - presentes(a);

  return (
    <>
      {dados && <p className="text-slate-600">{dados.aulas.length} aula(s) registrada(s) · mínimo do curso: {dados.frequenciaMinima}%</p>}
      {editavel && <Botao type="button" className="sm:w-auto sm:self-end" onClick={inserir}>Inserir lista de presença</Botao>}
      <Grade
        itens={dados && [...dados.aulas].sort((a, b) => b.data.localeCompare(a.data))}
        chave={(a) => a.data}
        rotuloBusca="Buscar por data"
        textoBusca={(a) => dataBr(a.data)}
        erro={erro}
        principal={{ titulo: 'Data da aula', nome: (a) => dataBr(a.data), detalhe: () => '' }}
        colunas={[
          { titulo: 'Presentes', celula: presentes, resumo: (a) => `${presentes(a)} presente(s)` },
          { titulo: 'Ausentes', celula: ausentes, resumo: (a) => `${ausentes(a)} ausente(s)` },
        ]}
        acoes={editavel
          ? [
              { rotulo: 'Editar', estilo: 'principal', executar: async (a) => abrir(a.data) },
              { rotulo: 'Excluir', estilo: 'perigo', executar: (a) => excluir(a.data) },
            ]
          : [{ rotulo: 'Ver', estilo: 'neutro', executar: async (a) => abrir(a.data) }]}
      />
    </>
  );
}
