import { useAcao } from '../../hooks/useAcao';
import { useDados } from '../../hooks/useDados';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { Recado } from '../../tipos';
import { resumoDaPublicacao } from './textos';

/** Lista de recados da turma e o que se pode fazer com eles. */
export function useRecados(turmaId: string) {
  const { dados, erro, recarregar } = useDados<Recado[]>(`/turmas/${turmaId}/recados`);
  const { falha, ocupado, executar } = useAcao();

  const alterar = (operacao: () => Promise<string>) =>
    executar(async () => {
      avisar(await operacao());
      await recarregar();
    });

  const reenviar = (r: Recado) =>
    alterar(async () => resumoDaPublicacao(await api<Recado>(`/recados/${r.id}/reenviar`, undefined, 'POST')));

  const excluir = async (r: Recado) => {
    if (!(await confirmar({ titulo: 'Excluir recado', mensagem: `O recado "${r.titulo}" será excluído. E-mails já enviados não são desfeitos.`, acao: 'Excluir', perigo: true }))) return;
    void alterar(async () => {
      await api(`/recados/${r.id}`, undefined, 'DELETE');
      return 'Recado excluído.';
    });
  };

  /** Chamada depois de publicar um recado novo. */
  const publicado = async (r: Recado) => {
    avisar(resumoDaPublicacao(r));
    await recarregar();
  };

  return { dados, erro, falha, ocupado, reenviar, excluir, publicado };
}
