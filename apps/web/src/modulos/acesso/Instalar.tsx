import { Link } from 'react-router';
import { Moldura } from '../../componentes/layout/Moldura';
import { Botao } from '../../componentes/ui';
import { useInstalacao } from './useInstalacao';

export function Instalar() {
  const { disponivel, instalar } = useInstalacao();

  return (
    <Moldura titulo="Instalar no celular">
      <p>O sistema fica na tela inicial, com ícone próprio. É gratuito e precisa de internet para funcionar.</p>
      {disponivel && <Botao onClick={instalar}>Instalar agora</Botao>}
      <h2 className="font-semibold">Android (Chrome)</h2>
      <ol className="list-decimal pl-5">
        <li>Toque no menu de três pontos.</li>
        <li>Escolha "Instalar app" ou "Adicionar à tela inicial".</li>
      </ol>
      <h2 className="font-semibold">iPhone (Safari)</h2>
      <ol className="list-decimal pl-5">
        <li>Toque no botão Compartilhar.</li>
        <li>Escolha "Adicionar à Tela de Início".</li>
      </ol>
      <Link className="ligacao text-center" to="/">Voltar</Link>
    </Moldura>
  );
}
