import type { SelectHTMLAttributes } from 'react';

export function Selecao({ rotulo, className, children, ...props }: { rotulo: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={className}>
      {rotulo}
      <select className="campo" {...props}>{children}</select>
    </label>
  );
}
