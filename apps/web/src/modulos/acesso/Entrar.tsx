import { Link, useNavigate } from 'react-router';
import { Moldura } from '../../componentes/layout/Moldura';
import { Aviso, Botao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';

export function Entrar() {
  const navegar = useNavigate();
  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    await api('/auth/entrar', campos);
    navegar('/');
  });

  return (
    <Moldura>
      <form onSubmit={enviar} className="flex flex-col gap-3">
        <label>E-mail<input className="campo" name="email" type="email" autoComplete="username" required /></label>
        <label>Senha<input className="campo" name="senha" type="password" autoComplete="current-password" required /></label>
        <Aviso erro={erro} />
        <Botao disabled={enviando}>Entrar</Botao>
      </form>
      <Link className="ligacao text-center" to="/recuperar">Esqueci minha senha</Link>
      <Link className="ligacao text-center" to="/instalar">Instalar no celular</Link>
    </Moldura>
  );
}
