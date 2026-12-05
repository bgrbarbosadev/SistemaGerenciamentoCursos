import { useOutletContext } from 'react-router';
import type { Usuario } from '../../servicos/api';

/** Quem está logado, nas telas dentro da área logada. */
export const useUsuario = () => useOutletContext<Usuario>();
