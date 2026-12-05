import { useState } from 'react';
import { guardarTema, Tema, temaGuardado } from '../../servicos/tema';

const OPCOES: [Tema, string, string][] = [
  ['claro', 'Claro', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19'],
  ['escuro', 'Escuro', 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'],
];

/** Escolha entre tema claro e escuro. A preferência fica guardada neste aparelho. */
export function EscolhaTema({ className = '' }: { className?: string }) {
  const [tema, setTema] = useState(temaGuardado);

  function escolher(novo: Tema) {
    guardarTema(novo);
    setTema(novo);
  }

  return (
    <div role="group" aria-label="Tema" className={`flex gap-1 rounded-full bg-white/10 p-1 ${className}`}>
      {OPCOES.map(([valor, rotulo, desenho]) => (
        <button key={valor} type="button" name={`tema-${valor}`} aria-pressed={tema === valor} onClick={() => escolher(valor)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1 text-sm ${tema === valor ? 'tema-marcado font-medium' : 'text-blue-200 hover:bg-white/10'}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={desenho} />
          </svg>
          {rotulo}
        </button>
      ))}
    </div>
  );
}
