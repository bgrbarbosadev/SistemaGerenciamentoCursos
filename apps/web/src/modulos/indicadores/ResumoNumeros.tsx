import type { Indicadores as Dados } from '../../tipos';
import { CartaoNumero } from './CartaoNumero';

export function ResumoNumeros({ dados, filtrado }: { dados: Dados; filtrado: boolean }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
      <CartaoNumero rotulo={filtrado ? 'Cursos com aulas' : 'Cursos ativos'} valor={dados.cursos} />
      <CartaoNumero rotulo={filtrado ? 'Turmas com aulas' : 'Turmas abertas'} valor={dados.turmas} />
      <CartaoNumero rotulo={filtrado ? 'Alunos nas turmas' : 'Alunos matriculados'} valor={dados.alunosMatriculados} />
      <CartaoNumero rotulo="Frequência média" valor={dados.frequenciaMedia === null ? '–' : `${dados.frequenciaMedia}%`} />
    </dl>
  );
}
