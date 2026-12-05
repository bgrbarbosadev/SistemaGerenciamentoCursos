import { useState } from 'react';
import { AreaTexto, Aviso, Botao, Campo, Selecao } from '../../componentes/ui';
import type { Conteudo, TipoConteudo } from '../../tipos';
import { TIPOS } from './tipos';
import { useSalvarConteudo } from './useSalvarConteudo';

interface Props {
  turmaId: string;
  conteudo?: Conteudo;
  concluir: () => void;
  cancelar: () => void;
}

export function FormularioConteudo({ turmaId, conteudo, concluir, cancelar }: Props) {
  const [tipo, setTipo] = useState<TipoConteudo>(conteudo?.tipo ?? 'ARQUIVO');
  const { erro, enviando, enviar } = useSalvarConteudo(turmaId, conteudo, concluir);

  return (
    <form onSubmit={enviar} className="cadastro flex flex-col gap-3 rounded-md border border-blue-900 bg-white p-3">
      <Selecao rotulo="Tipo" name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoConteudo)} disabled={!!conteudo}>
        {Object.entries(TIPOS).map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
      </Selecao>
      <Campo rotulo="Título" name="titulo" defaultValue={conteudo?.titulo} required />
      <AreaTexto rotulo={tipo === 'EXERCICIO' ? 'Enunciado' : tipo === 'TEXTO' ? 'Texto' : 'Observações (opcional)'}
        name="texto" defaultValue={conteudo?.texto ?? ''} required={tipo === 'TEXTO'} />
      {(tipo === 'VIDEO' || tipo === 'EXERCICIO') && (
        <Campo rotulo={tipo === 'VIDEO' ? 'Link do vídeo no YouTube' : 'Link (opcional)'} name="link" type="url"
          defaultValue={conteudo?.link ?? ''} required={tipo === 'VIDEO'} />
      )}
      {!conteudo && (tipo === 'ARQUIVO' || tipo === 'EXERCICIO') && (
        <Campo rotulo={`Arquivo, até 20 MB${tipo === 'EXERCICIO' ? ' (opcional)' : ''}`} name="arquivo" type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.txt,.png,.jpg,.jpeg,.mp3" required={tipo === 'ARQUIVO'} />
      )}
      <Aviso erro={erro} />
      <Botao disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar conteúdo'}</Botao>
      <Botao variante="secundario" type="button" onClick={cancelar}>Cancelar</Botao>
    </form>
  );
}
