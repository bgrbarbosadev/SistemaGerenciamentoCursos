import { Campo } from '../../componentes/ui';
import type { Pessoa } from '../../tipos';
import { useConsultaCep } from './useConsultaCep';

export function CamposEndereco({ pessoa }: { pessoa?: Pessoa }) {
  const { avisoCep, consultarCep } = useConsultaCep(pessoa?.cep);
  return (
    <>
      <div className="sm:col-span-2">
        <Campo className="block" rotulo="CEP" name="cep" inputMode="numeric" maxLength={9} pattern="\d{5}-?\d{3}" title="8 dígitos" defaultValue={pessoa?.cep ?? ''} onChange={consultarCep} required />
        {avisoCep && <p role="status" className="mt-1 text-sm text-slate-600">{avisoCep}</p>}
      </div>
      <Campo className="sm:col-span-4" rotulo="Logradouro" name="logradouro" defaultValue={pessoa?.logradouro ?? ''} required />
      <Campo className="sm:col-span-2" rotulo="Número" name="numero" defaultValue={pessoa?.numero ?? ''} required />
      <Campo className="sm:col-span-4" rotulo="Complemento (opcional)" name="complemento" defaultValue={pessoa?.complemento ?? ''} />
      <Campo className="sm:col-span-3" rotulo="Bairro" name="bairro" defaultValue={pessoa?.bairro ?? ''} required />
      <Campo className="sm:col-span-2" rotulo="Cidade" name="cidade" defaultValue={pessoa?.cidade ?? ''} required />
      <Campo className="sm:col-span-1" rotulo="UF" name="uf" maxLength={2} defaultValue={pessoa?.uf ?? ''} required />
    </>
  );
}
