import type { ButtonHTMLAttributes } from 'react';

const VARIANTES = { principal: 'botao', secundario: 'botao-secundario', ligacao: 'ligacao' };

type Props = { variante?: keyof typeof VARIANTES } & ButtonHTMLAttributes<HTMLButtonElement>;

export function Botao({ variante = 'principal', className = '', ...props }: Props) {
  return <button className={`${VARIANTES[variante]} ${className}`.trim()} {...props} />;
}
