import { useParams } from 'react-router';
import { Aviso, Cabecalho } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Curso, Pessoa, Turma } from '../../tipos';
import { FormularioTurma } from './FormularioTurma';

export function FormTurma() {
  const { id } = useParams();
  const turma = useDados<Turma>(id ? `/turmas/${id}` : null);
  const cursos = useDados<Curso[]>('/cursos');
  const professores = useDados<Pessoa[]>('/professores');
  const pronto = cursos.dados && professores.dados && (!id || turma.dados?.id === id);

  return (
    <>
      <Cabecalho titulo={id ? 'Editar turma' : 'Nova turma'} />
      <Aviso erro={turma.erro || cursos.erro || professores.erro} />
      {pronto && (
        <FormularioTurma key={id ?? 'novo'} turma={id ? turma.dados : undefined}
          cursos={cursos.dados!.filter((c) => c.ativo || c.id === turma.dados?.cursoId)}
          professores={professores.dados!.filter((p) => p.ativo || p.id === turma.dados?.professorId)} />
      )}
    </>
  );
}
