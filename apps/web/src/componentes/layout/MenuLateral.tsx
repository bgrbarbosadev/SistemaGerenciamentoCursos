import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Usuario } from '../../servicos/api';
import { EscolhaTema } from './EscolhaTema';
import { NavegacaoMenu } from './NavegacaoMenu';

// Mesmo ponto de corte das classes "lg:" abaixo.
const TELA_LARGA = '(min-width: 64rem)';

/** Menu à esquerda; no celular e no tablet, fica recolhido e desliza pela lateral ao tocar no ícone de três riscos. */
export function MenuLateral({ usuario, sair }: { usuario: Usuario; sair: () => void }) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  useEffect(() => {
    if (!aberto) return;
    const largura = window.matchMedia(TELA_LARGA);
    const aoAlargar = () => largura.matches && setAberto(false);
    const aoTeclar = (evento: KeyboardEvent) => evento.key === 'Escape' && setAberto(false);
    largura.addEventListener('change', aoAlargar);
    document.addEventListener('keydown', aoTeclar);
    // A página atrás do menu não rola.
    document.body.style.overflow = 'hidden';
    return () => {
      largura.removeEventListener('change', aoAlargar);
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = '';
    };
  }, [aberto]);

  return (
    <>
      <header className="barra-topo sticky top-0 z-20 flex items-center gap-3 bg-blue-950 px-3 py-3 text-white print:hidden lg:hidden">
        <button type="button" name="abrir-menu" aria-label="Abrir menu" aria-expanded={aberto} aria-controls="menu-lateral"
          className="rounded-md p-2 hover:bg-white/10" onClick={() => setAberto(true)}>
          <Icone desenho="M4 6h16M4 12h16M4 18h16" />
        </button>
        <Titulo />
      </header>
      {aberto && <div aria-hidden="true" className="fixed inset-0 z-30 bg-slate-900/60 print:hidden lg:hidden" onClick={fechar} />}
      <aside id="menu-lateral"
        // Fechado, fica invisível também para o teclado e o leitor de tela.
        className={`${aberto ? 'visible translate-x-0 shadow-2xl' : 'invisible -translate-x-full'} fixed inset-y-0 left-0 z-40 flex w-64 max-w-[85vw] flex-col bg-blue-950 text-white transition-[translate,visibility] duration-200 print:hidden lg:visible lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 lg:shadow-none lg:transition-none`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-4 py-4">
          <Titulo aoClicar={fechar} />
          <button type="button" name="fechar-menu" aria-label="Fechar menu" className="rounded-md p-1.5 hover:bg-white/10 lg:hidden" onClick={fechar}>
            <Icone desenho="M6 6l12 12M18 6 6 18" />
          </button>
          <EscolhaTema className="w-full" />
        </div>
        <div className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto px-2 pb-3 pt-3">
          <NavegacaoMenu secretaria={usuario.perfis.includes('SECRETARIA')} aoEscolher={fechar} />
          <div className="border-t border-white/15 px-3 pt-3">
            <p className="mb-2 text-sm text-blue-200">{usuario.nome}</p>
            <button className="underline" onClick={sair}>Sair</button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Titulo({ aoClicar }: { aoClicar?: () => void }) {
  return (
    <Link to="/" onClick={aoClicar}>
      <span className="block font-semibold">Gestão de Cursos</span>
      <span className="block text-sm text-blue-200">Capacitação Ministerial</span>
    </Link>
  );
}

function Icone({ desenho }: { desenho: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d={desenho} />
    </svg>
  );
}
