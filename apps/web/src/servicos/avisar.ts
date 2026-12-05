/** Avisos rápidos no topo da tela. Separado do componente pelo mesmo motivo de confirmar.ts. */
export interface Aviso {
  id: number;
  texto: string;
  /** "atencao" para algo que deu certo só em parte; fica mais tempo na tela. */
  tipo: 'sucesso' | 'atencao';
  duracao: number;
}

type Painel = (aviso: Aviso) => void;

// Mesmo cuidado de confirmar.ts com a atualização automática do desenvolvimento.
const estado: { mostrar?: Painel; contador: number } = import.meta.hot?.data.estado ?? { contador: 0 };
if (import.meta.hot) import.meta.hot.data.estado = estado;

/** Usado somente pelo componente <Avisos>. */
export function ligarAvisos(painel: Painel) {
  estado.mostrar = painel;
  return () => {
    estado.mostrar = undefined;
  };
}

export function avisar(texto: string, tipo: Aviso['tipo'] = 'sucesso') {
  estado.mostrar?.({ id: ++estado.contador, texto, tipo, duracao: tipo === 'sucesso' ? 1500 : 3000 });
}
