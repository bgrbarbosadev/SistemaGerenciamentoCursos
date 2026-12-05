import { useState } from 'react';
import { Link } from 'react-router';
import { Moldura } from '../../componentes/layout/Moldura';
import { Aviso, Botao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';

export function Recuperar() {
  const [mensagem, setMensagem] = useState('');
  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    const resposta = await api<{ mensagem: string }>('/auth/recuperar', campos);
    setMensagem(resposta.mensagem);
  });

  return (
    <Moldura titulo="Recuperar acesso">
      {mensagem ? (
        <p role="status" className="text-center">{mensagem}</p>
      ) : (
        <form onSubmit={enviar} className="flex flex-col gap-3">
          <label>E-mail<input className="campo" name="email" type="email" required /></label>
          <Aviso erro={erro} />
          <Botao disabled={enviando}>Enviar link</Botao>
        </form>
      )}
      <Link className="ligacao text-center" to="/entrar">Voltar</Link>
    </Moldura>
  );
}
