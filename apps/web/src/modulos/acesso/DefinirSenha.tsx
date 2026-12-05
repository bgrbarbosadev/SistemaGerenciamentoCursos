import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Moldura } from '../../componentes/layout/Moldura';
import { api } from '../../servicos/api';
import { FormNovaSenha } from './FormNovaSenha';

export function DefinirSenha() {
  const codigo = useLocation().hash.slice(1);
  const [pronto, setPronto] = useState(false);

  return (
    <Moldura titulo="Definir senha">
      {pronto ? (
        <p role="status" className="text-center">Senha definida.</p>
      ) : !codigo ? (
        <p role="alert" className="text-center">Abra esta página pelo link recebido no e-mail.</p>
      ) : (
        <FormNovaSenha rotuloBotao="Salvar senha" gravar={async (senha) => {
          await api('/auth/definir-senha', { codigo, senha });
          setPronto(true);
        }} />
      )}
      <Link className="ligacao text-center" to="/entrar">Ir para o login</Link>
    </Moldura>
  );
}
