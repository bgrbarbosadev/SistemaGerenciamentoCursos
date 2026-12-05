import { useState } from 'react';
import { AreaTexto, Aviso, Botao, Campo, Marcador } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import type { Recado } from '../../tipos';

export function NovoRecado({ turmaId, publicado }: { turmaId: string; publicado: (r: Recado) => Promise<void> }) {
  const [versao, setVersao] = useState(0);
  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    const recado = await api<Recado>(`/turmas/${turmaId}/recados`, {
      titulo: campos.titulo, mensagem: campos.mensagem, enviarEmail: 'enviarEmail' in campos,
    });
    setVersao((v) => v + 1); // limpa o formulário
    await publicado(recado);
  });
  return (
    <form key={versao} onSubmit={enviar} className="cadastro flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-3">
      <h2 className="font-semibold">Novo recado</h2>
      <Campo rotulo="Assunto" name="titulo" maxLength={120} required />
      <AreaTexto rotulo="Mensagem" name="mensagem" maxLength={3000} required />
      <Marcador rotulo="Enviar também por e-mail aos alunos" name="enviarEmail" defaultChecked />
      <Aviso erro={erro} />
      <Botao disabled={enviando}>{enviando ? 'Enviando…' : 'Publicar recado'}</Botao>
    </form>
  );
}
