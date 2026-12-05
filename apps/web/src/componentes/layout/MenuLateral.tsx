import { useState } from 'react';
import { Link } from 'react-router';
import type { Usuario } from '../../servicos/api';
import { EscolhaTema } from './EscolhaTema';
import { NavegacaoMenu } from './NavegacaoMenu';

/** Menu à esquerda; no celular, fica no topo e abre pelo botão "Menu". */
export function MenuLateral({ usuario, sair }: { usuario: Usuario; sair: () => void }) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  return (
    <aside className="flex flex-col bg-blue-950 text-white print:hidden md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:border-b md:border-white/15">
        <Link to="/" onClick={fechar}>
          <span className="block font-semibold">Gestão de Cursos</span>
          <span className="block text-sm text-blue-200">Capacitação Ministerial</span>
        </Link>
        <button className="rounded-md border border-white/40 px-3 py-1.5 md:hidden" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
          Menu
        </button>
        <EscolhaTema className="w-full" />
      </div>
      <div className={`${aberto ? 'flex' : 'hidden'} flex-1 flex-col justify-between gap-4 overflow-y-auto px-2 pb-3 md:flex md:pt-3`}>
        <NavegacaoMenu secretaria={usuario.perfis.includes('SECRETARIA')} aoEscolher={fechar} />
        <div className="border-t border-white/15 px-3 pt-3">
          <p className="mb-2 text-sm text-blue-200">{usuario.nome}</p>
          <button className="underline" onClick={sair}>Sair</button>
        </div>
      </div>
    </aside>
  );
}
