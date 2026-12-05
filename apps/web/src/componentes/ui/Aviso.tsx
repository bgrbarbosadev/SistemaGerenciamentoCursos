export function Aviso({ erro }: { erro: string }) {
  return erro ? <p role="alert" className="rounded-md bg-red-50 p-3 text-red-800">{erro}</p> : null;
}
