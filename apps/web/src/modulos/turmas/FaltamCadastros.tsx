import { Link } from 'react-router';

export function FaltamCadastros() {
  return (
    <p>
      Antes de criar uma turma, cadastre <Link className="ligacao" to="/cursos/novo">um curso</Link> e{' '}
      <Link className="ligacao" to="/professores/novo">um professor</Link>.
    </p>
  );
}
