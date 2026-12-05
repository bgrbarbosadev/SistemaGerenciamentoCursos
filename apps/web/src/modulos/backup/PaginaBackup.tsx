import { Aviso, Cabecalho } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import { FazerBackup } from './FazerBackup';
import { Restaurar } from './Restaurar';

export function PaginaBackup() {
  const { dados, erro } = useDados<{ senhaConfigurada: boolean }>('/backup');

  return (
    <>
      <Cabecalho titulo="Backup" />
      <Aviso erro={erro} />
      {dados && (
        <>
          <FazerBackup senhaConfigurada={dados.senhaConfigurada} />
          <Restaurar senhaConfigurada={dados.senhaConfigurada} />
        </>
      )}
    </>
  );
}
