import { Botao } from '../../componentes/ui';

export type Secao = 'alunos' | 'matricular' | 'conteudo' | 'presenca' | 'recados' | 'encerramento';

interface Props {
  carregada: boolean;
  temMatriculas: boolean;
  aberta: boolean;
  alunos: number;
  abrir: (secao: Secao) => void;
}

export function SecoesTurma({ carregada, temMatriculas, aberta, alunos, abrir }: Props) {
  const secoes: [Secao, string][] = [
    ['conteudo', 'Conteúdo da turma'],
    ['presenca', 'Lista de presença'],
    ['recados', 'Recados'],
    ['encerramento', aberta ? 'Encerrar turma' : 'Certificados'],
  ];
  return (
    <nav aria-label="Seções da turma" className="grid gap-2 sm:grid-cols-5 [&>*]:px-2 [&>*]:text-sm">
      <Botao variante="secundario" type="button" name="alunos" onClick={() => abrir('alunos')} disabled={!carregada || !temMatriculas}>
        Alunos ({alunos})
      </Botao>
      {secoes.map(([nome, rotulo]) => (
        <Botao variante="secundario" key={nome} type="button" name={nome} onClick={() => abrir(nome)} disabled={!carregada}>{rotulo}</Botao>
      ))}
    </nav>
  );
}
