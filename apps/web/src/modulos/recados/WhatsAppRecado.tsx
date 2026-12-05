import { useState } from 'react';
import { Botao } from '../../componentes/ui';
import type { Recado } from '../../tipos';
import { compartilharWhatsapp } from '../../utils/whatsapp';
import { ContatosWhatsApp } from './ContatosWhatsApp';

export function WhatsAppRecado({ turmaId, recado }: { turmaId: string; recado: Recado }) {
  const [aberto, setAberto] = useState(false);
  const texto = `*${recado.titulo}*\n\n${recado.mensagem}`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-4">
        <a className="ligacao" href={compartilharWhatsapp(texto)} target="_blank" rel="noopener noreferrer">Enviar ao grupo no WhatsApp</a>
        <Botao variante="ligacao" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>Enviar aluno por aluno</Botao>
      </div>
      {aberto && <ContatosWhatsApp turmaId={turmaId} texto={texto} />}
    </div>
  );
}
