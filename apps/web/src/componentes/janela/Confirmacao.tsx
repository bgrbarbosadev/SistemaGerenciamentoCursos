import { useEffect, useState } from 'react';
import { ligarJanela, Pedido } from '../../servicos/confirmar';
import { JanelaConfirmacao } from './JanelaConfirmacao';

/** Fica montado uma única vez, na raiz da aplicação. */
export function Confirmacao() {
  const [pedido, setPedido] = useState<Pedido>();

  useEffect(() => ligarJanela(setPedido), []);

  return pedido ? <JanelaConfirmacao key={pedido.id} {...pedido} /> : null;
}
