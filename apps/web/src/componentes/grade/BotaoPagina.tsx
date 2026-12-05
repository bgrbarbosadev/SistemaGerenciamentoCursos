interface Props {
  rotulo: string;
  simbolo: string;
  destino: number;
  desligado: boolean;
  irPara: (pagina: number) => void;
}

export function BotaoPagina({ rotulo, simbolo, destino, desligado, irPara }: Props) {
  return (
    <button type="button" aria-label={rotulo} title={rotulo} disabled={desligado} onClick={() => irPara(destino)}
      className="size-7 rounded border border-slate-300 bg-white text-sm leading-none text-blue-900 hover:bg-blue-50 disabled:opacity-35 disabled:hover:bg-white">
      <span aria-hidden="true">{simbolo}</span>
    </button>
  );
}
