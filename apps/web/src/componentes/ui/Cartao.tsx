import type { HTMLAttributes } from 'react';

type Props = { como?: 'div' | 'article' | 'section' } & HTMLAttributes<HTMLElement>;

/** Bloco com borda e fundo, usado em listas e resumos. */
export function Cartao({ como: Elemento = 'div', className = '', ...props }: Props) {
  return <Elemento className={`rounded-md border border-slate-200 bg-white ${className}`.trim()} {...props} />;
}
