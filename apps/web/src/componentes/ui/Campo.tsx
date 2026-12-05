import type { InputHTMLAttributes } from 'react';

export function Campo({ rotulo, className = '', ...props }: { rotulo: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={className}>
      {rotulo}
      <input className="campo" {...props} />
    </label>
  );
}
