import { useModal } from '../../hooks/useModal';

const CONTATO = 'block rounded-md border border-blue-900 px-3 py-2 text-sm font-medium text-blue-900 hover:bg-blue-50';

export function JanelaSobre({ fechar }: { fechar: () => void }) {
  const modal = useModal(fechar);

  return (
    <dialog {...modal} aria-labelledby="sobre-titulo"
      // Clique fora do cartão (no fundo escurecido) também fecha.
      onClick={(evento) => evento.target === evento.currentTarget && fechar()}
      className="m-auto w-[calc(100%-2rem)] max-w-xs overflow-hidden rounded-xl bg-white p-0 text-center text-slate-900 shadow-2xl backdrop:bg-slate-900/60">
      <div className="relative bg-blue-950 px-5 py-4 text-white">
        <button type="button" aria-label="Fechar janela" className="absolute right-2 top-2 rounded-md px-2 py-0.5 text-blue-200 hover:bg-white/10" onClick={fechar}>✕</button>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mb-1 size-8" fill="currentColor">
          <path d="M10.5 2h3v5.5H19v3h-5.5V22h-3V10.5H5v-3h5.5z" />
        </svg>
        <h2 id="sobre-titulo" className="text-lg font-semibold">Gestão de Cursos</h2>
        <p className="text-sm text-blue-200">Escola de Capacitação Ministerial</p>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <p className="text-xs text-slate-500">© 2026 Todos os direitos reservados</p>
        <p className="text-sm">
          Desenvolvido por<br />
          <strong>Bruno Gaspar Romeiro Barbosa</strong>
        </p>
        <a href="https://wa.me/5524988549631" target="_blank" rel="noreferrer" className={CONTATO}>WhatsApp (24) 98854-9631</a>
        <a href="mailto:bgrbarbosa.dev@gmail.com" className={`${CONTATO} break-all`}>bgrbarbosa.dev@gmail.com</a>
      </div>
    </dialog>
  );
}
