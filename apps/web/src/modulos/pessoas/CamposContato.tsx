import { CampoData } from '../../componentes/data/CampoData';
import { Campo, Marcador } from '../../componentes/ui';
import type { Pessoa } from '../../tipos';
import { hoje } from '../../utils/datas';
import { mascararCampo, mascaraTelefone } from '../../utils/mascaras';

interface Props {
  pessoa?: Pessoa;
  aluno: boolean;
  aoMudarNascimento: (iso: string) => void;
}

/** Nome, e-mail, nascimento e telefone. */
export function CamposContato({ pessoa, aluno, aoMudarNascimento }: Props) {
  return (
    <>
      <Campo className="sm:col-span-6" rotulo="Nome completo" name="nomeCompleto" defaultValue={pessoa?.nomeCompleto} required />
      <Campo className="sm:col-span-4" rotulo="E-mail" name="email" type="email" defaultValue={pessoa?.email} required />
      <CampoData className="sm:col-span-2" rotulo={`Nascimento${aluno ? '' : ' (opcional)'}`} name="dataNascimento"
        defaultValue={pessoa?.dataNascimento ?? ''} max={hoje()} aoMudar={aoMudarNascimento} required={aluno} />
      <Campo className="sm:col-span-3" rotulo="Telefone com DDD" name="telefone" type="tel" inputMode="numeric" placeholder="(00) 00000-0000"
        pattern="\(\d{2}\) \d{4,5}-\d{4}" title="DDD e número, como (24) 98888-4444" defaultValue={mascaraTelefone(pessoa?.telefone ?? '')}
        onChange={(e) => mascararCampo(e.target, mascaraTelefone)} required />
      {/* Alinhado pela caixa do telefone (abaixo do rótulo), mesmo quando aparece o aviso embaixo dela. */}
      <div className="sm:col-span-3 sm:self-start sm:pt-7">
        <div className="flex min-h-[2.625rem] items-center">
          <Marcador rotulo="Este telefone tem WhatsApp" name="telefoneWhatsapp" defaultChecked={pessoa?.telefoneWhatsapp ?? true} />
        </div>
      </div>
    </>
  );
}
