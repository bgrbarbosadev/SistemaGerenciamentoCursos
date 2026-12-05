import { Grade } from '../../componentes/grade';
import { Etiqueta } from '../../componentes/ui';
import type { ListaPresenca } from '../../tipos';

type Aluno = ListaPresenca['alunos'][number];

export function GradeAptos({ alunos, aulas }: { alunos: Aluno[]; aulas: number }) {
  const frequencia = (a: Aluno) => `${a.presencas} de ${aulas} aula(s) · ${a.percentual}%`;
  const situacao = (a: Aluno) => (a.atingiuMinimo ? 'Apto' : 'Não atinge');
  return (
    <Grade
      itens={alunos}
      chave={(a) => a.matriculaId}
      rotuloBusca="Buscar aluno pelo nome"
      textoBusca={(a) => a.nome}
      principal={{ titulo: 'Aluno', nome: (a) => a.nome, detalhe: () => '' }}
      colunas={[
        { titulo: 'Frequência', celula: frequencia, resumo: frequencia },
        { titulo: 'Situação', celula: (a) => <Etiqueta texto={situacao(a)} destaque={a.atingiuMinimo} />, resumo: situacao },
      ]}
      acoes={[]}
    />
  );
}
