import { Botao } from '../../componentes/ui';

export type Aba = 'conteudo' | 'alunos' | 'presenca' | 'frequencia' | 'recados';
const ABAS_GESTOR: [Aba, string][] = [['conteudo', 'Conteúdo'], ['alunos', 'Alunos'], ['presenca', 'Presença'], ['recados', 'Recados']];
const ABAS_ALUNO: [Aba, string][] = [['conteudo', 'Conteúdo'], ['frequencia', 'Frequência'], ['recados', 'Recados']];

export function AbasDaTurma({ gestor, atual, escolher }: { gestor: boolean; atual: Aba; escolher: (aba: Aba) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {(gestor ? ABAS_GESTOR : ABAS_ALUNO).map(([valor, rotulo]) => (
        <Botao key={valor} variante={atual === valor ? 'principal' : 'secundario'} aria-pressed={atual === valor} onClick={() => escolher(valor)}>
          {rotulo}
        </Botao>
      ))}
    </div>
  );
}
