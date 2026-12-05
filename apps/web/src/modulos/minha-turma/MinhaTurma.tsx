import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Turma } from '../../tipos';
import { Conteudos } from '../conteudos/Conteudos';
import { MinhaFrequencia } from '../frequencia/MinhaFrequencia';
import { Presenca } from '../presenca/Presenca';
import { Recados } from '../recados/Recados';
import { Aba, AbasDaTurma } from './AbasDaTurma';
import { Contatos } from './Contatos';

export function MinhaTurma() {
  const { id } = useParams();
  const { dados: turma, erro } = useDados<Turma & { gestor: boolean }>(`/minhas-turmas/${id}`);
  const [aba, setAba] = useState<Aba>('conteudo');

  return (
    <>
      <Aviso erro={erro} />
      {turma && (
        <>
          <h1 className="text-2xl font-semibold">{turma.cursoNome} · {turma.nome}</h1>
          <p className="text-slate-600">Professor: {turma.professorNome} · {turma.situacao === 'ABERTA' ? 'Aberta' : 'Encerrada'}</p>
          <AbasDaTurma gestor={turma.gestor} atual={aba} escolher={setAba} />
          {aba === 'conteudo' && <Conteudos turmaId={turma.id} editavel={turma.gestor && turma.situacao === 'ABERTA'} />}
          {aba === 'alunos' && <Contatos turmaId={turma.id} />}
          {aba === 'presenca' && <Presenca turmaId={turma.id} />}
          {aba === 'frequencia' && <MinhaFrequencia turmaId={turma.id} />}
          {aba === 'recados' && <Recados turmaId={turma.id} gestor={turma.gestor} />}
        </>
      )}
      <Link className="ligacao text-center" to="/">Voltar</Link>
    </>
  );
}
