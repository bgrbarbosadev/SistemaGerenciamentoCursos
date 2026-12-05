import { Cartao } from '../../componentes/ui';

export function CartaoNumero({ rotulo, valor }: { rotulo: string; valor: number | string }) {
  return (
    <Cartao className="p-3">
      <dt className="text-sm text-slate-500">{rotulo}</dt>
      <dd className="text-3xl font-semibold text-slate-900">{valor}</dd>
    </Cartao>
  );
}
