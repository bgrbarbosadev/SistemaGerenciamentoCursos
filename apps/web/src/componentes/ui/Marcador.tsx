import type { InputHTMLAttributes } from 'react';

export function Marcador({ rotulo, ...props }: { rotulo: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-wrap items-center gap-2">
      <input type="checkbox" className="size-5" {...props} />
      {rotulo}
    </label>
  );
}
