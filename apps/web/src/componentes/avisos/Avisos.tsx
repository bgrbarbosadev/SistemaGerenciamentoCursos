import { useEffect, useRef, useState } from 'react';
import { Aviso, ligarAvisos } from '../../servicos/avisar';
import { CartaoAviso } from './CartaoAviso';

/** Fica montado uma única vez, na raiz: o aviso continua na tela mesmo ao trocar de página. */
export function Avisos() {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  useEffect(() => ligarAvisos((novo) => setAvisos((atuais) => [...atuais.slice(-2), novo])), []);

  // Uma janela aberta cobre o resto da tela; como "popover", o aviso novo aparece por cima dela.
  const area = useRef<HTMLDivElement>(null);
  const ultimo = avisos.at(-1)?.id;
  useEffect(() => {
    const elemento = area.current!;
    if (ultimo === undefined) return;
    if (elemento.matches(':popover-open')) elemento.hidePopover();
    elemento.showPopover();
  }, [ultimo]);

  const fechar = (id: number) => setAvisos((atuais) => atuais.filter((a) => a.id !== id));

  return (
    <div ref={area} popover="manual" role="status" aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 bottom-auto m-0 w-full max-w-none flex-col items-center gap-2 overflow-visible border-0 bg-transparent px-3 py-0 [&:popover-open]:flex">
      {avisos.map((a) => <CartaoAviso key={a.id} aviso={a} fechar={fechar} />)}
    </div>
  );
}
