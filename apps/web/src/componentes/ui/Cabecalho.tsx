import { Link } from 'react-router';

export function Cabecalho({ titulo, novo }: { titulo: string; novo?: { para: string; rotulo: string } }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      {novo && <Link to={novo.para} className="botao w-auto">{novo.rotulo}</Link>}
    </div>
  );
}
