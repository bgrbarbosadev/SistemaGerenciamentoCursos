import { useParams } from 'react-router';
import { Aviso, Cabecalho } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Curso } from '../../tipos';
import { FormularioCurso } from './FormularioCurso';

export function FormCurso() {
  const { id } = useParams();
  const { dados: cursos, erro } = useDados<Curso[]>('/cursos');
  const curso = cursos?.find((c) => c.id === id);
  return (
    <>
      <Cabecalho titulo={id ? 'Editar curso' : 'Novo curso'} />
      <Aviso erro={erro || (id && cursos && !curso ? 'Curso não encontrado' : '')} />
      {cursos && (!id || curso) && <FormularioCurso key={id ?? 'novo'} curso={curso} outros={cursos.filter((c) => c.id !== id)} />}
    </>
  );
}
