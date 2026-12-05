import { Aviso, Botao, Campo } from '../../componentes/ui';
import { useRestaurar } from './useRestaurar';

/** Volta o sistema ao estado de um arquivo de backup escolhido no aparelho. */
export function Restaurar({ senhaConfigurada }: { senhaConfigurada: boolean }) {
  const { erro, enviando, enviar } = useRestaurar();

  return (
    <form id="restaurar" onSubmit={enviar} className="flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Restaurar backup</h2>
      <label>Arquivo do backup (.bin), no local onde foi salvo
        <input className="campo" type="file" name="arquivo" accept=".bin" required />
      </label>
      <Campo rotulo={senhaConfigurada ? 'Senha do backup (só se for diferente da atual)' : 'Senha do backup'} name="senha" type="password"
        minLength={12} autoComplete="off" required={!senhaConfigurada} />
      <Aviso erro={erro} />
      <Botao variante="secundario" className="sm:w-auto sm:self-end" disabled={enviando}>{enviando ? 'Restaurando…' : 'Restaurar backup'}</Botao>
    </form>
  );
}
