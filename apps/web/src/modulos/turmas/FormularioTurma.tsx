import { useNavigate } from 'react-router';
import { AcoesFormulario, Campo, Selecao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmarSalvar } from '../../servicos/confirmar';
import type { Curso, Pessoa, Turma } from '../../tipos';
import { FaltamCadastros } from './FaltamCadastros';

export function FormularioTurma({ turma, cursos, professores }: { turma?: Turma; cursos: Curso[]; professores: Pessoa[] }) {
  const navegar = useNavigate();
  const voltar = () => navegar('/turmas');
  const encerrada = turma?.situacao === 'ENCERRADA';
  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    const corpo = {
      cursoId: turma?.cursoId ?? campos.cursoId,
      professorId: campos.professorId,
      semestre: Number(campos.semestre),
      ano: Number(campos.ano),
    };
    if (!(await confirmarSalvar('a turma'))) return;
    const salva = await api<Turma>(turma ? `/turmas/${turma.id}` : '/turmas', corpo, turma ? 'PUT' : 'POST');
    avisar(`Turma ${salva.cursoNome} · ${salva.nome} salva.`);
    voltar();
  });

  if (!cursos.length || !professores.length) return <FaltamCadastros />;

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <Selecao rotulo="Curso" name="cursoId" defaultValue={turma?.cursoId ?? ''} disabled={!!turma} required>
        <option value="" disabled>Escolha</option>
        {cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
      </Selecao>
      <Selecao rotulo="Professor" name="professorId" defaultValue={turma?.professorId ?? ''} disabled={encerrada} required>
        <option value="" disabled>Escolha</option>
        {professores.map((p) => <option key={p.id} value={p.id}>{p.nomeCompleto}</option>)}
      </Selecao>
      <div className="grid grid-cols-2 gap-3">
        <Selecao rotulo="Semestre" name="semestre" defaultValue={turma?.semestre ?? (new Date().getMonth() < 6 ? 1 : 2)} disabled={encerrada}>
          <option value={1}>1</option>
          <option value={2}>2</option>
        </Selecao>
        <Campo rotulo="Ano" name="ano" type="number" min={2000} max={2100} defaultValue={turma?.ano ?? new Date().getFullYear()} disabled={encerrada} required />
      </div>
      <AcoesFormulario erro={erro} enviando={enviando} cancelar={voltar} salvar={!encerrada} />
    </form>
  );
}
