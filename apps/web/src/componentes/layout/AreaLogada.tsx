import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { TrocarSenha } from '../../modulos/acesso/TrocarSenha';
import { api, Usuario } from '../../servicos/api';
import { MenuLateral } from './MenuLateral';

/** Área logada: confere a sessão e mostra o menu conforme o perfil. */
export function AreaLogada() {
  const navegar = useNavigate();
  const [usuario, setUsuario] = useState<Usuario>();

  useEffect(() => {
    api<Usuario>('/auth/eu').then(setUsuario).catch(() => navegar('/entrar', { replace: true }));
  }, [navegar]);

  if (!usuario) return null;

  async function sair() {
    await api('/auth/sair', undefined, 'POST');
    navegar('/entrar');
  }

  if (usuario.trocarSenha) return <TrocarSenha usuario={usuario} concluir={setUsuario} sair={sair} />;

  return (
    <div className="min-h-screen lg:flex">
      <MenuLateral usuario={usuario} sair={sair} />
      <main className="mx-auto flex w-full max-w-4xl min-w-0 flex-col gap-4 self-start p-4 md:py-8 lg:px-4 xl:px-8 print:max-w-none print:p-0">
        <Outlet context={usuario} />
      </main>
    </div>
  );
}
