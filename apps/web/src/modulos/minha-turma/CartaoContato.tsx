import type { Contato } from '../../tipos';
import { linkWhatsapp } from '../../utils/whatsapp';

export function CartaoContato({ contato: a }: { contato: Contato }) {
  return (
    <li className="rounded-md border border-slate-200 bg-white p-3">
      <p className="font-medium">{a.nome}{a.situacao === 'DESISTENTE' && <span className="text-sm text-slate-500"> (matrícula cancelada)</span>}</p>
      <a className="ligacao block break-words text-sm" href={`mailto:${a.email}`}>{a.email}</a>
      <p className="text-sm">
        {a.telefone}
        {a.whatsapp && <> · <a className="ligacao" href={linkWhatsapp(a.telefone)} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}
      </p>
    </li>
  );
}
