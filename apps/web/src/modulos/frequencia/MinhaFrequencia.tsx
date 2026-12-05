import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import { enderecoCertificado } from '../../servicos/certificado';
import type { MinhaFrequencia as Dados } from '../../tipos';
import { MinhasAulas } from './MinhasAulas';

export function MinhaFrequencia({ turmaId }: { turmaId: string }) {
  const { dados, erro } = useDados<Dados>(`/minhas-turmas/${turmaId}/frequencia`);
  return (
    <section className="flex flex-col gap-3">
      <Aviso erro={erro} />
      {dados && (
        <>
          <p className="text-3xl font-semibold">{dados.percentual}%</p>
          <p className="text-slate-600">
            {dados.presencas} presença(s) em {dados.aulas.length} aula(s). Mínimo para o certificado: {dados.frequenciaMinima}%.
          </p>
          {dados.certificadoDisponivel && <a className="botao" href={enderecoCertificado(dados.matriculaId)} download>Baixar certificado</a>}
          <MinhasAulas aulas={dados.aulas} />
        </>
      )}
    </section>
  );
}
