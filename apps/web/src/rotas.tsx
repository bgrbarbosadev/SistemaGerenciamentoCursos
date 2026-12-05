import { Navigate, Route, Routes } from 'react-router';
import { AreaLogada } from './componentes/layout/AreaLogada';
import { RestritaSecretaria } from './componentes/layout/RestritaSecretaria';
import { DefinirSenha } from './modulos/acesso/DefinirSenha';
import { Entrar } from './modulos/acesso/Entrar';
import { Instalar } from './modulos/acesso/Instalar';
import { Recuperar } from './modulos/acesso/Recuperar';
import { PaginaBackup } from './modulos/backup/PaginaBackup';
import { FormCurso } from './modulos/cursos/FormCurso';
import { ListaCursos } from './modulos/cursos/ListaCursos';
import { Inicio } from './modulos/inicio/Inicio';
import { MinhaTurma } from './modulos/minha-turma/MinhaTurma';
import { FormPessoa } from './modulos/pessoas/FormPessoa';
import { ListaPessoas } from './modulos/pessoas/ListaPessoas';
import { ALUNOS, PROFESSORES } from './modulos/pessoas/papeis';
import { DetalheTurma } from './modulos/turmas/DetalheTurma';
import { FormTurma } from './modulos/turmas/FormTurma';
import { ListaTurmas } from './modulos/turmas/ListaTurmas';

export function Rotas() {
  return (
    <Routes>
      <Route path="/entrar" element={<Entrar />} />
      <Route path="/instalar" element={<Instalar />} />
      <Route path="/recuperar" element={<Recuperar />} />
      <Route path="/definir-senha" element={<DefinirSenha />} />
      <Route element={<AreaLogada />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/minhas-turmas/:id" element={<MinhaTurma />} />
        <Route element={<RestritaSecretaria />}>
          {[ALUNOS, PROFESSORES].map((papel) => (
            <Route key={papel.rota} path={`/${papel.rota}`}>
              <Route index element={<ListaPessoas key={papel.rota} papel={papel} />} />
              <Route path="novo" element={<FormPessoa key={`${papel.rota}-novo`} papel={papel} />} />
              <Route path=":id" element={<FormPessoa key={papel.rota} papel={papel} />} />
            </Route>
          ))}
          <Route path="/backup" element={<PaginaBackup />} />
          <Route path="/cursos" element={<ListaCursos />} />
          <Route path="/cursos/novo" element={<FormCurso />} />
          <Route path="/cursos/:id" element={<FormCurso />} />
          <Route path="/turmas" element={<ListaTurmas />} />
          <Route path="/turmas/novo" element={<FormTurma />} />
          <Route path="/turmas/:id" element={<DetalheTurma />} />
          <Route path="/turmas/:id/editar" element={<FormTurma />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
