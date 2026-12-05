import { useState } from 'react';
import { JanelaSobre } from './JanelaSobre';

/** Botão "Sobre", que abre a janelinha com os créditos e o contato do desenvolvedor. No menu, é igual aos demais itens. */
export function Sobre({ noMenu = false }: { noMenu?: boolean }) {
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <button type="button" name="sobre" aria-haspopup="dialog" onClick={() => setAberta(true)}
        className={noMenu
          ? 'rounded-md px-3 py-2 text-left hover:bg-white/10'
          : 'mt-4 inline-flex items-center gap-2 self-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-blue-900 shadow-sm transition hover:border-blue-900 hover:bg-blue-900 hover:text-white'}>
        {!noMenu && (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
          </svg>
        )}
        Sobre
      </button>
      {aberta && <JanelaSobre fechar={() => setAberta(false)} />}
    </>
  );
}
