import type { TextareaHTMLAttributes } from 'react';

export function AreaTexto({ rotulo, ...props }: { rotulo: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label>
      {rotulo}
      <textarea className="campo" rows={4} {...props} />
    </label>
  );
}
