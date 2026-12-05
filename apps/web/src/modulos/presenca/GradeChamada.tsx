import { Grade } from '../../componentes/grade';
import { Etiqueta } from '../../componentes/ui';
import type { AlunoChamado, Chamada } from './useChamada';

/** Cada aluno fica em Presente ou Ausente; a lista nova começa com todos ausentes. */
export function GradeChamada({ chamada: { dados, erro, chamados, marcados, marcar }, editavel }: { chamada: Chamada; editavel: boolean }) {
  const aulas = dados?.aulas.length ?? 0;
  const frequencia = (a: AlunoChamado) => `${a.presencas} de ${aulas} aula(s) · ${a.percentual}%`;
  const situacao = (a: AlunoChamado) => (!aulas ? 'Sem aulas' : a.atingiuMinimo ? 'Atinge o mínimo' : 'Abaixo do mínimo');

  return (
    <Grade
      itens={dados && chamados}
      chave={(a) => a.matriculaId}
      rotuloBusca="Buscar aluno pelo nome"
      textoBusca={(a) => a.nome}
      erro={erro}
      principal={{ titulo: 'Aluno', nome: (a) => a.nome, detalhe: () => '' }}
      colunas={[
        { titulo: 'Frequência', celula: frequencia, resumo: frequencia },
        { titulo: 'Situação', celula: (a) => <Etiqueta texto={situacao(a)} destaque={!!aulas && a.atingiuMinimo} />, resumo: situacao },
      ]}
      acoes={editavel
        ? [
            { rotulo: 'Presente', estilo: 'principal', opcao: { marcada: (a) => marcados.has(a.matriculaId), escolher: (a) => marcar(a.matriculaId) } },
            { rotulo: 'Ausente', estilo: 'perigo', opcao: { marcada: (a) => !marcados.has(a.matriculaId), escolher: (a) => marcar(a.matriculaId) } },
          ]
        : []}
    />
  );
}
