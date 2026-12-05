import { useEffect, useState } from 'react';

interface PedidoInstalacao extends Event {
  prompt(): Promise<void>;
}

// O navegador avisa uma única vez, possivelmente antes de a página ser aberta.
let pedido: PedidoInstalacao | undefined;
window.addEventListener('beforeinstallprompt', (evento) => {
  evento.preventDefault();
  pedido = evento as PedidoInstalacao;
  window.dispatchEvent(new Event('instalacao-disponivel'));
});

export function useInstalacao() {
  const [disponivel, setDisponivel] = useState(!!pedido);

  useEffect(() => {
    const avisar = () => setDisponivel(true);
    window.addEventListener('instalacao-disponivel', avisar);
    return () => window.removeEventListener('instalacao-disponivel', avisar);
  }, []);

  async function instalar() {
    await pedido?.prompt();
    pedido = undefined;
    setDisponivel(false);
  }

  return { disponivel, instalar };
}
