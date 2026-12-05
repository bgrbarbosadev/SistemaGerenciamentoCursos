import { RefObject, useState } from 'react';
import { MesDoCalendario, PropsMes } from './MesDoCalendario';
import { LARGURA } from './posicao';

/**
 * Calendário em português, com a semana começando no domingo.
 * O calendário do navegador aparece no idioma instalado nele, por isso este é próprio.
 */
export function Calendario({ janela, ...props }: PropsMes & { janela: RefObject<HTMLDivElement | null> }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div ref={janela} popover="auto" role="dialog" aria-label="Calendário"
      onToggle={(e) => setAberto(e.newState === 'open')}
      style={{ width: LARGURA }}
      className="fixed inset-auto m-0 max-h-[calc(100vh-1rem)] overflow-auto rounded-lg border border-slate-300 bg-white p-3 text-slate-900 shadow-xl">
      {/* Montado só enquanto aberto: assim sempre começa no mês da data atual do campo. */}
      {aberto && <MesDoCalendario {...props} escolher={(iso) => { props.escolher(iso); janela.current!.hidePopover(); }} />}
    </div>
  );
}
