import { Navigate, Outlet } from 'react-router';
import { useUsuario } from './useUsuario';

/** Só organiza a navegação; quem protege os dados é o servidor. */
export function RestritaSecretaria() {
  const usuario = useUsuario();
  return usuario.perfis.includes('SECRETARIA') ? <Outlet context={usuario} /> : <Navigate to="/" replace />;
}
