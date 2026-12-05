import { Botao, Cartao } from '../../componentes/ui';
import type { Recado } from '../../tipos';
import { diaDoRecado, situacaoDosEmails } from './textos';
import { WhatsAppRecado } from './WhatsAppRecado';

interface Props {
  turmaId: string;
  recado: Recado;
  ocupado: boolean;
  reenviar: () => void;
}

export function DetalheRecado({ turmaId, recado, ocupado, reenviar }: Props) {
  return (
    <Cartao como="article" className="flex flex-col gap-2 p-3">
      <p className="text-sm text-slate-500">{diaDoRecado(recado)} · {recado.autorNome}</p>
      <h3 className="font-medium">{recado.titulo}</h3>
      <p className="whitespace-pre-wrap break-words">{recado.mensagem}</p>
      <p className="text-sm text-slate-600">E-mail: {situacaoDosEmails(recado)}</p>
      <WhatsAppRecado turmaId={turmaId} recado={recado} />
      {!!recado.emails?.pendentes && (
        <Botao variante="ligacao" type="button" className="self-start" onClick={reenviar} disabled={ocupado}>Reenviar e-mails pendentes</Botao>
      )}
    </Cartao>
  );
}
