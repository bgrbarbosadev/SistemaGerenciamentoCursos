import { Campo, Marcador } from '../../componentes/ui';
import type { Pessoa } from '../../tipos';

export function CamposResponsavel({ pessoa }: { pessoa?: Pessoa }) {
  return (
    <fieldset className="grid gap-3 rounded-md border border-amber-400 bg-amber-50 p-3 sm:col-span-6">
      <legend className="px-1 font-medium">Responsável (menor de 18 anos)</legend>
      <Campo rotulo="Nome do responsável" name="responsavelNome" defaultValue={pessoa?.responsavelNome ?? ''} required />
      <Campo rotulo="Contato do responsável" name="responsavelContato" defaultValue={pessoa?.responsavelContato ?? ''} required />
      <Marcador rotulo="O responsável autorizou o cadastro e o uso dos dados" name="consentimento" defaultChecked={pessoa?.consentimento} required />
    </fieldset>
  );
}
