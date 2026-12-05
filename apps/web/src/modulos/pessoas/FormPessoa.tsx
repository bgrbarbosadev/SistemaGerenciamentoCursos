import { useParams } from 'react-router';
import { Aviso, Cabecalho } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Pessoa } from '../../tipos';
import { FormularioPessoa } from './FormularioPessoa';
import type { Papel } from './papeis';

export function FormPessoa({ papel }: { papel: Papel }) {
  const { id } = useParams();
  const { dados, erro, recarregar } = useDados<Pessoa>(id ? `/${papel.rota}/${id}` : null);

  return (
    <>
      <Cabecalho titulo={id ? `Editar ${papel.um}` : `Novo ${papel.um}`} />
      <Aviso erro={erro} />
      {(!id || dados?.id === id) && <FormularioPessoa key={id ?? 'novo'} papel={papel} pessoa={id ? dados : undefined} recarregar={recarregar} />}
    </>
  );
}
