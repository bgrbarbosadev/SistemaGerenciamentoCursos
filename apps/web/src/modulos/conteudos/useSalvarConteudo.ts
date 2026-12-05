import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { enviarComArquivo } from '../../servicos/envio';
import type { Conteudo } from '../../tipos';

const MAXIMO = 20 * 1024 * 1024;

export function useSalvarConteudo(turmaId: string, conteudo: Conteudo | undefined, concluir: () => void) {
  return useEnvio(async (campos, formulario) => {
    if (conteudo) {
      await api(`/conteudos/${conteudo.id}`, { titulo: campos.titulo, tipo: conteudo.tipo, texto: campos.texto, link: campos.link }, 'PUT');
    } else {
      const arquivo = formulario.get('arquivo');
      if (arquivo instanceof File) {
        if (arquivo.size > MAXIMO) throw new Error('O arquivo passa de 20 MB');
        if (!arquivo.name) formulario.delete('arquivo');
      }
      for (const nome of ['texto', 'link']) if (!formulario.get(nome)) formulario.delete(nome);
      await enviarComArquivo(`/turmas/${turmaId}/conteudos`, formulario, 'conteudo');
    }
    avisar('Conteúdo salvo.');
    concluir();
  });
}
