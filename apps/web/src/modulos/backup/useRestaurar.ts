import { useEnvio } from '../../hooks/useEnvio';
import { confirmar } from '../../servicos/confirmar';
import { enviarComArquivo } from '../../servicos/envio';

export function useRestaurar() {
  return useEnvio(async (_, formulario) => {
    const sim = await confirmar({
      titulo: 'Restaurar backup',
      mensagem: 'Todos os dados atuais serão substituídos pelos do arquivo escolhido. O que foi cadastrado depois dele deixa de aparecer. Antes, o sistema guarda uma cópia do estado atual com a mesma senha.',
      acao: 'Restaurar',
      perigo: true,
    });
    if (!sim) return;
    if (!formulario.get('senha')) formulario.delete('senha');
    const { copiaAnterior } = await enviarComArquivo<{ copiaAnterior: string }>('/backup/restaurar', formulario, 'backup');
    await confirmar({
      titulo: 'Backup restaurado',
      mensagem: `Entre novamente, com o e-mail e a senha que valiam na data do backup. O estado anterior foi guardado no arquivo ${copiaAnterior}, junto dos backups do servidor.`,
      acao: 'Ir para o login',
      cancelar: null,
    });
    window.location.assign('/entrar');
  });
}
