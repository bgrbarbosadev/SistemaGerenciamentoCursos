import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AcoesFormulario, Campo, Marcador } from '../../componentes/ui';
import type { Pessoa } from '../../tipos';
import { CamposContato } from './CamposContato';
import { CamposEndereco } from './CamposEndereco';
import { CamposResponsavel } from './CamposResponsavel';
import { ehMenor } from './idade';
import type { Papel } from './papeis';
import { useSalvarPessoa } from './useSalvarPessoa';

interface Props {
  papel: Papel;
  pessoa?: Pessoa;
  recarregar: () => Promise<void>;
}

export function FormularioPessoa({ papel, pessoa, recarregar }: Props) {
  const navegar = useNavigate();
  const [nascimento, setNascimento] = useState(pessoa?.dataNascimento ?? '');
  const voltar = () => navegar(`/${papel.rota}`);
  const { erro, enviando, enviar } = useSalvarPessoa({ papel, pessoa, recarregar, concluir: voltar });

  return (
    <form onSubmit={enviar} className="cadastro grid gap-3 sm:grid-cols-6">
      <CamposContato pessoa={pessoa} aluno={papel.rota === 'alunos'} aoMudarNascimento={setNascimento} />
      <CamposEndereco pessoa={pessoa} />
      <Campo className="sm:col-span-6" rotulo="Ministério de que participa (opcional)" name="ministerio" defaultValue={pessoa?.ministerio ?? ''} />
      {ehMenor(nascimento) && <CamposResponsavel pessoa={pessoa} />}
      {pessoa && (
        <div className="sm:col-span-6">
          <Marcador rotulo="Inativar cadastro (a pessoa deixa de ter acesso ao sistema)" name="inativar" defaultChecked={!pessoa.ativo} />
        </div>
      )}
      <div className="flex flex-col gap-3 sm:col-span-6">
        <AcoesFormulario erro={erro} enviando={enviando} cancelar={voltar} />
      </div>
    </form>
  );
}
