import { Aviso } from './Aviso';
import { Botao } from './Botao';

interface Props {
  erro: string;
  enviando: boolean;
  cancelar: () => void;
  /** Falso quando o registro só pode ser consultado. */
  salvar?: boolean;
}

/** Rodapé dos formulários de cadastro: erro, Salvar e Cancelar. */
export function AcoesFormulario({ erro, enviando, cancelar, salvar = true }: Props) {
  return (
    <>
      <Aviso erro={erro} />
      {salvar && <Botao disabled={enviando}>Salvar</Botao>}
      <Botao variante="secundario" type="button" className="bg-white" disabled={enviando} onClick={cancelar}>Cancelar</Botao>
    </>
  );
}
