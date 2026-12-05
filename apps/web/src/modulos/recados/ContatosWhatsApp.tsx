import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Contato } from '../../tipos';
import { linkWhatsapp } from '../../utils/whatsapp';

export function ContatosWhatsApp({ turmaId, texto }: { turmaId: string; texto: string }) {
  const contatos = useDados<Contato[]>(`/minhas-turmas/${turmaId}/alunos`);
  const comWhatsapp = contatos.dados?.filter((a) => a.whatsapp && a.situacao !== 'DESISTENTE');
  return (
    <>
      <Aviso erro={contatos.erro} />
      <ul className="divide-y divide-slate-200 rounded-md border border-slate-200">
        {comWhatsapp?.map((a) => (
          <li key={a.id} className="flex justify-between gap-3 p-2">
            <span>{a.nome}</span>
            <a className="ligacao" href={linkWhatsapp(a.telefone, texto)} target="_blank" rel="noopener noreferrer">Abrir</a>
          </li>
        ))}
        {comWhatsapp?.length === 0 && <li className="p-2 text-slate-500">Nenhum aluno com WhatsApp.</li>}
      </ul>
    </>
  );
}
