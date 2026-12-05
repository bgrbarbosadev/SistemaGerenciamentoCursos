import type { Indicadores as Dados } from '../../tipos';
import { Barra } from './Barra';
import { Grafico } from './Grafico';

interface Props {
  cursos: Dados['porCurso'];
  legenda: string;
  vazio: string;
}

export function GraficoMatriculados({ cursos, legenda, vazio }: Props) {
  const maior = Math.max(1, ...cursos.map((c) => c.matriculados));
  return (
    <Grafico titulo="Alunos matriculados por curso" legenda={legenda} vazio={vazio}>
      {cursos.map((c) => (
        <Barra key={c.id} rotulo={c.nome} valor={String(c.matriculados)} largura={(c.matriculados * 100) / maior}
          dica={`${c.nome}: ${c.matriculados} aluno(s) matriculado(s)`} />
      ))}
    </Grafico>
  );
}
