/**
 * Pedidos de confirmação. Fica separado do componente da janela de propósito: se os dois estivessem no mesmo
 * arquivo, a atualização automática do desenvolvimento criaria uma cópia desta variável sem a janela ligada.
 */
export interface Pergunta {
  titulo: string;
  mensagem: string;
  /** Texto do botão que confirma, dizendo o que vai acontecer. */
  acao: string;
  /** Texto do botão de desistir; `null` para mensagens com um botão só. */
  cancelar?: string | null;
  /** Para exclusões e outras ações que tiram algo: botão vermelho e foco no "Cancelar". */
  perigo?: boolean;
}

export type Pedido = Pergunta & { id: number; responder: (sim: boolean) => void };

type Janela = (pedido: Pedido | undefined) => void;

// Guardado fora do módulo no desenvolvimento: a cópia criada pela atualização automática continua ligada à janela.
const estado: { mostrar?: Janela; contador: number } = import.meta.hot?.data.estado ?? { contador: 0 };
if (import.meta.hot) import.meta.hot.data.estado = estado;

/** Usado somente pelo componente <Confirmacao>. Devolve a função que o desliga. */
export function ligarJanela(janela: Janela) {
  estado.mostrar = janela;
  return () => {
    estado.mostrar = undefined;
  };
}

/** Substitui o window.confirm por uma janela do próprio sistema. Responde true ao confirmar. */
export function confirmar(pergunta: Pergunta): Promise<boolean> {
  return new Promise((resolver, recusar) => {
    const janela = estado.mostrar;
    if (!janela) return recusar(new Error('Recarregue a página (F5) e tente novamente.'));
    janela({
      ...pergunta,
      id: ++estado.contador,
      responder: (sim) => {
        estado.mostrar?.(undefined);
        resolver(sim);
      },
    });
  });
}

/** Pergunta feita antes de gravar um cadastro. */
export const confirmarSalvar = (oQue: string, complemento = '') =>
  confirmar({ titulo: 'Salvar', mensagem: `Deseja salvar ${oQue}?${complemento}`, acao: 'Salvar' });
