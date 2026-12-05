export function Etiqueta({ texto, destaque }: { texto: string; destaque: boolean }) {
  return <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${destaque ? 'bg-green-100 text-green-800' : 'bg-slate-200'}`}>{texto}</span>;
}
