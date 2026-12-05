import type { ReactNode } from 'react';
import { Sobre } from './Sobre';

/** Moldura das telas de acesso (entrar, senha, instalação). */
export function Moldura({ titulo, semSobre, children }: { titulo?: string; semSobre?: boolean; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-4">
      <header className="text-center">
        <h1 className="text-balance text-3xl font-bold text-blue-950">Gestão de Cursos</h1>
        <p className="mt-2 text-sm uppercase tracking-wide text-slate-500">Escola de Capacitação Ministerial</p>
      </header>
      {titulo && <h2 className="text-center text-2xl font-semibold">{titulo}</h2>}
      {children}
      {!semSobre && <Sobre />}
    </main>
  );
}
