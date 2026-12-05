import { useRef, useState } from 'react';
import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Indicadores as Dados } from '../../tipos';
import { BarraDoMomento } from './BarraDoMomento';
import { FiltroPeriodo } from './FiltroPeriodo';
import { GraficoFrequencia } from './GraficoFrequencia';
import { GraficoMatriculados } from './GraficoMatriculados';
import { descreverPeriodo, Periodo } from './periodo';
import { ResumoNumeros } from './ResumoNumeros';
import { TabelaIndicadores } from './TabelaIndicadores';
import { useMomento } from './useMomento';

/** Painel da secretaria: números gerais e comparação entre os cursos, com filtro de período e impressão. */
export function Indicadores() {
  const [{ de, ate }, setPeriodo] = useState<Periodo>({ de: '', ate: '' });
  const invertido = !!de && !!ate && de > ate;
  const filtro = new URLSearchParams({ ...(de && { de }), ...(ate && { ate }) }).toString();
  const { dados, erro } = useDados<Dados>(invertido ? null : `/painel${filtro ? `?${filtro}` : ''}`);
  const tabela = useRef<HTMLDetailsElement>(null);
  const momento = useMomento(tabela);
  const filtrado = !!filtro && !invertido;
  const periodo = filtrado ? descreverPeriodo({ de, ate }) : 'situação atual';

  if (!dados) return <Aviso erro={erro} />;
  const semCursos = filtrado ? 'Nenhuma aula no período.' : 'Nenhum curso cadastrado.';

  return (
    <>
      <BarraDoMomento momento={momento} periodo={periodo} />
      <FiltroPeriodo periodo={{ de, ate }} mudar={setPeriodo} />
      <Aviso erro={invertido ? 'A data inicial é posterior à final.' : erro} />
      <ResumoNumeros dados={dados} filtrado={filtrado} />
      <GraficoMatriculados cursos={dados.porCurso} vazio={semCursos}
        legenda={filtrado ? `Matriculados nas turmas com aulas no período (${periodo})` : 'Cursando em turmas abertas'} />
      <GraficoFrequencia cursos={dados.porCurso} vazio={semCursos}
        legenda={`Presenças sobre as ${dados.aulas} aula(s) registrada(s)${filtrado ? ' no período' : ''}. O traço vertical marca o mínimo para o certificado.`} />
      <TabelaIndicadores ref={tabela} cursos={dados.porCurso} />
    </>
  );
}
