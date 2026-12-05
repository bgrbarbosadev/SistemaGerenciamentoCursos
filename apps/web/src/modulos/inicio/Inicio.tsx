import { useUsuario } from '../../componentes/layout/useUsuario';
import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Certificado, Recado, Turma } from '../../tipos';
import { Indicadores } from '../indicadores/Indicadores';
import { MeusCertificados } from './MeusCertificados';
import { TurmasDoUsuario } from './TurmasDoUsuario';
import { UltimosRecados } from './UltimosRecados';

export function Inicio() {
  const usuario = useUsuario();
  const { dados, erro } = useDados<{ lecionando: Turma[]; cursando: Turma[] }>('/minhas-turmas');
  const certificados = useDados<Certificado[]>('/certificados/meus');
  const recados = useDados<(Recado & { cursoNome: string })[]>('/recados/meus');
  const secretaria = usuario.perfis.includes('SECRETARIA');

  return (
    <>
      <h1 className="text-2xl font-semibold print:hidden">Olá, {usuario.nome}</h1>
      {secretaria && (
        <h1 className="hidden text-xl font-semibold print:block">Escola de Capacitação Ministerial · Painel</h1>
      )}
      <Aviso erro={erro || certificados.erro || recados.erro} />
      {secretaria && <Indicadores />}
      <div className={`flex flex-col gap-4 ${secretaria ? 'print:hidden' : ''}`}>
        {!!recados.dados?.length && <UltimosRecados recados={recados.dados} />}
        {!!certificados.dados?.length && <MeusCertificados certificados={certificados.dados} />}
        {dados && (
          <>
            {(usuario.perfis.includes('PROFESSOR') || dados.lecionando.length > 0) && <TurmasDoUsuario titulo="Turmas que leciono" turmas={dados.lecionando} />}
            {(usuario.perfis.includes('ALUNO') || dados.cursando.length > 0) && <TurmasDoUsuario titulo="Meus cursos" turmas={dados.cursando} />}
          </>
        )}
      </div>
    </>
  );
}
