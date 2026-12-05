import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { Conteudo } from '../../tipos';

/** Pergunta e exclui. Devolve false se a pessoa desistir. */
export async function excluirConteudo(c: Conteudo) {
  if (!(await confirmar({ titulo: 'Excluir conteúdo', mensagem: `"${c.titulo}" será excluído desta turma.`, acao: 'Excluir', perigo: true }))) return false;
  await api(`/conteudos/${c.id}`, undefined, 'DELETE');
  avisar('Conteúdo excluído.');
  return true;
}
