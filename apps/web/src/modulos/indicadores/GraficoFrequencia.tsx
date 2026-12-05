import type { Indicadores as Dados } from '../../tipos';
import { Barra } from './Barra';
import { Grafico } from './Grafico';

interface Props {
  cursos: Dados['porCurso'];
  legenda: string;
  vazio: string;
}

export function GraficoFrequencia({ cursos, legenda, vazio }: Props) {
  return (
    <Grafico titulo="Frequência por curso" legenda={legenda} vazio={vazio}>
      {cursos.map((c) => (
        <Barra key={c.id} rotulo={c.nome} valor={c.frequencia === null ? 'Sem aulas' : `${c.frequencia}%`}
          largura={c.frequencia ?? 0} minimo={c.frequenciaMinima}
          alerta={c.frequencia !== null && c.frequencia < c.frequenciaMinima}
          dica={`${c.nome}: ${c.frequencia === null ? 'sem aulas registradas' : `${c.frequencia}% de frequência`} (mínimo ${c.frequenciaMinima}%)`} />
      ))}
    </Grafico>
  );
}
