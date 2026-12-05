import { Janela } from '../../componentes/janela/Janela';
import { Aviso, Botao } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Matricula, Pessoa, Turma } from '../../tipos';
import { GradeDisponiveis } from './GradeDisponiveis';
import { GradeMatriculados } from './GradeMatriculados';
import { useMatriculas } from './useMatriculas';

type Vista = 'alunos' | 'matricular';

interface Props {
  turmaId: string;
  turma?: Turma;
  matriculas: { dados?: Matricula[]; recarregar: () => Promise<void> };
  vista: Vista;
  mudarVista: (vista: Vista) => void;
  fechar: () => void;
}

/** Alunos da turma e, a partir dela, a busca para matricular. */
export function JanelaAlunos({ turmaId, turma, matriculas, vista, mudarVista, fechar }: Props) {
  const alunos = useDados<Pessoa[]>('/alunos');
  const aberta = turma?.situacao === 'ABERTA';
  const ativas = matriculas.dados?.filter((m) => m.situacao !== 'DESISTENTE');
  // Quem teve a matrícula cancelada volta a aparecer para ser matriculado.
  const matriculados = new Set(ativas?.map((m) => m.pessoaId));
  const disponiveis = matriculas.dados && turma
    ? alunos.dados?.filter((a) => a.ativo && !matriculados.has(a.id) && a.id !== turma.professorId)
    : undefined;
  // Matriculado: volta direto para a lista da turma.
  const { matricular, cancelar } = useMatriculas(turmaId, async () => {
    await matriculas.recarregar();
  }, () => mudarVista('alunos'));

  return (
    <Janela titulo={vista === 'alunos' ? `Alunos da turma (${ativas?.length ?? 0})` : 'Matricular aluno'} vista={vista} fechar={fechar}>
      <Aviso erro={alunos.erro} />
      {vista === 'alunos' ? (
        <>
          {aberta && <Botao type="button" className="sm:w-auto sm:self-end" onClick={() => mudarVista('matricular')}>Matricular aluno</Botao>}
          <GradeMatriculados matriculas={matriculas.dados} aberta={aberta} cancelar={cancelar} />
        </>
      ) : (
        <>
          <GradeDisponiveis alunos={disponiveis} matricular={matricular} />
          <Botao variante="secundario" type="button" className="bg-white sm:w-auto sm:self-start" onClick={() => mudarVista('alunos')}>
            Voltar aos alunos da turma
          </Botao>
        </>
      )}
    </Janela>
  );
}
