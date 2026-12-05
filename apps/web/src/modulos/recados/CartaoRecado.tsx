import { Botao, Cartao } from '../../componentes/ui';
import type { Recado } from '../../tipos';
import { diaDoRecado } from './textos';
import { WhatsAppRecado } from './WhatsAppRecado';

interface Props {
  turmaId: string;
  recado: Recado;
  gestao?: { ocupado: boolean; reenviar: () => void; excluir: () => void };
}

/** Recado na área do professor e do aluno. */
export function CartaoRecado({ turmaId, recado: r, gestao }: Props) {
  return (
    <Cartao como="article" className="flex flex-col gap-2 p-3">
      <p className="text-sm text-slate-500">{diaDoRecado(r)} · {r.autorNome}</p>
      <h3 className="font-medium">{r.titulo}</h3>
      <p className="whitespace-pre-wrap break-words">{r.mensagem}</p>
      {gestao && (
        <>
          <p className="text-sm text-slate-600">
            {r.emails?.total ? `E-mail: ${r.emails.enviados} de ${r.emails.total} enviado(s)` : 'Publicado sem e-mail'}
          </p>
          <WhatsAppRecado turmaId={turmaId} recado={r} />
          <div className="flex flex-wrap gap-4">
            {!!r.emails?.pendentes && <Botao variante="ligacao" onClick={gestao.reenviar} disabled={gestao.ocupado}>Reenviar e-mails pendentes</Botao>}
            <Botao variante="ligacao" onClick={gestao.excluir} disabled={gestao.ocupado}>Excluir</Botao>
          </div>
        </>
      )}
    </Cartao>
  );
}
