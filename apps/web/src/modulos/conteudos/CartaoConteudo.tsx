import { Botao, Cartao } from '../../componentes/ui';
import type { Conteudo } from '../../tipos';
import { CorpoDoConteudo } from './CorpoDoConteudo';
import { TIPOS } from './tipos';

export function CartaoConteudo({ conteudo: c, acoes }: { conteudo: Conteudo; acoes?: { editar: () => void; excluir: () => void } }) {
  return (
    <Cartao como="article" className="flex flex-col gap-2 p-3">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium">{c.titulo}</h3>
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs">{TIPOS[c.tipo]}</span>
      </div>
      <CorpoDoConteudo conteudo={c} />
      {acoes && (
        <div className="flex gap-4">
          <Botao variante="ligacao" onClick={acoes.editar}>Editar</Botao>
          <Botao variante="ligacao" onClick={acoes.excluir}>Excluir</Botao>
        </div>
      )}
    </Cartao>
  );
}
