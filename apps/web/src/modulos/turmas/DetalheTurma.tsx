import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Aviso, Botao } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Matricula, Turma } from '../../tipos';
import { JanelaEncerramento } from '../certificados/JanelaEncerramento';
import { JanelaConteudo } from '../conteudos/JanelaConteudo';
import { JanelaPresenca } from '../presenca/JanelaPresenca';
import { JanelaRecados } from '../recados/JanelaRecados';
import { JanelaAlunos } from './JanelaAlunos';
import { Secao, SecoesTurma } from './SecoesTurma';

/** Página de uma turma: cada seção abre em uma janela. */
export function DetalheTurma() {
  const { id } = useParams();
  const turma = useDados<Turma>(`/turmas/${id}`);
  const matriculas = useDados<Matricula[]>(`/matriculas?turmaId=${id}`);
  const [janela, setJanela] = useState<Secao>();

  const aberta = turma.dados?.situacao === 'ABERTA';
  const ativas = matriculas.dados?.filter((m) => m.situacao !== 'DESISTENTE');
  const fechar = () => setJanela(undefined);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{turma.dados ? `${turma.dados.cursoNome} · ${turma.dados.nome}` : 'Turma'}</h1>
        {aberta && (
          <Botao type="button" name="matricular" className="w-auto" onClick={() => setJanela('matricular')} disabled={!matriculas.dados}>
            Matricular aluno
          </Botao>
        )}
      </div>
      {turma.dados && <p className="text-slate-600">Professor: {turma.dados.professorNome} · {aberta ? 'Aberta' : 'Encerrada'}</p>}
      <SecoesTurma carregada={!!turma.dados} temMatriculas={!!matriculas.dados} aberta={aberta} alunos={ativas?.length ?? 0} abrir={setJanela} />
      <Aviso erro={turma.erro || matriculas.erro} />

      {(janela === 'alunos' || janela === 'matricular') && (
        <JanelaAlunos turmaId={id!} turma={turma.dados} matriculas={matriculas} vista={janela} mudarVista={setJanela} fechar={fechar} />
      )}
      {turma.dados && janela === 'conteudo' && <JanelaConteudo turma={turma.dados} fechar={fechar} />}
      {turma.dados && janela === 'presenca' && (
        <JanelaPresenca turma={turma.dados} fechar={() => { fechar(); void matriculas.recarregar(); }} />
      )}
      {turma.dados && janela === 'recados' && <JanelaRecados turma={turma.dados} fechar={fechar} />}
      {turma.dados && janela === 'encerramento' && (
        <JanelaEncerramento turma={turma.dados} aoMudar={() => Promise.all([turma.recarregar(), matriculas.recarregar()])} fechar={fechar} />
      )}
      <Link className="botao-secundario block bg-white text-center" to="/turmas">Voltar às turmas</Link>
    </>
  );
}
