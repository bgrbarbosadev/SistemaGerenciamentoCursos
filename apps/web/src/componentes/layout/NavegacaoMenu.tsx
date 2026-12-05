import { NavLink } from 'react-router';
import { Sobre } from './Sobre';

const MENU_SECRETARIA = [
  ['/alunos', 'Alunos'],
  ['/professores', 'Professores'],
  ['/cursos', 'Cursos'],
  ['/turmas', 'Turmas'],
  ['/backup', 'Backup'],
];

export function NavegacaoMenu({ secretaria, aoEscolher }: { secretaria: boolean; aoEscolher: () => void }) {
  const itens = [['/', 'Início'], ...(secretaria ? MENU_SECRETARIA : [])];
  return (
    <nav className="flex flex-col gap-1">
      {itens.map(([para, rotulo]) => (
        <NavLink key={para} to={para} end={para === '/'} onClick={aoEscolher}
          className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? 'bg-white font-medium text-blue-950' : 'hover:bg-white/10'}`}>
          {rotulo}
        </NavLink>
      ))}
      {secretaria && <Sobre noMenu />}
    </nav>
  );
}
