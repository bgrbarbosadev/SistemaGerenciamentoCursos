import { api, ErroApi } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { Matricula, Pessoa } from '../../tipos';

/** Matricular e cancelar. Os erros destas ações aparecem na própria grade. */
export function useMatriculas(turmaId: string, recarregar: () => Promise<void>, aoMatricular: () => void) {
  async function matricular(aluno: Pessoa) {
    const corpo = { turmaId, pessoaId: aluno.id };
    let criada: Matricula & { emailEnviado: boolean };
    try {
      criada = await api('/matriculas', corpo);
    } catch (falha) {
      if (!(falha instanceof ErroApi && falha.codigo === 'PRE_REQUISITO')) throw falha;
      if (!(await confirmar({ titulo: 'Pré-requisito pendente', mensagem: falha.message, acao: 'Matricular mesmo assim' }))) return;
      criada = await api('/matriculas', { ...corpo, ignorarPreRequisito: true });
    }
    if (criada.emailEnviado) avisar(`${criada.alunoNome} foi matriculado(a) e avisado(a) por e-mail.`);
    else avisar(`${criada.alunoNome} foi matriculado(a), mas o e-mail falhou. Use "Reenviar link" na tela de alunos.`, 'atencao');
    await recarregar();
    aoMatricular();
  }

  async function cancelar(m: Matricula) {
    const sim = await confirmar({
      titulo: 'Cancelar matrícula',
      mensagem: `${m.alunoNome} deixará de ter acesso ao conteúdo desta turma.`,
      acao: 'Cancelar matrícula',
      cancelar: 'Voltar',
      perigo: true,
    });
    if (!sim) return;
    await api(`/matriculas/${m.id}/situacao`, { situacao: 'DESISTENTE' }, 'PATCH');
    avisar(`Matrícula de ${m.alunoNome} cancelada.`);
    await recarregar();
  }

  return { matricular, cancelar };
}
