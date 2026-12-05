import { Grade } from '../../componentes/grade';
import type { Recado } from '../../tipos';
import { diaDoRecado, situacaoDosEmails } from './textos';

interface Props {
  recados?: Recado[];
  erro: string;
  ver: (recado: Recado) => void;
  excluir: (recado: Recado) => Promise<void>;
}

export function GradeRecados({ recados, erro, ver, excluir }: Props) {
  return (
    <Grade
      itens={recados}
      chave={(r) => r.id}
      rotuloBusca="Buscar por assunto"
      textoBusca={(r) => r.titulo}
      erro={erro}
      principal={{ titulo: 'Assunto', nome: (r) => r.titulo, detalhe: (r) => `${diaDoRecado(r)} · ${r.autorNome}` }}
      colunas={[{ titulo: 'E-mail', celula: situacaoDosEmails, resumo: situacaoDosEmails }]}
      acoes={[
        { rotulo: 'Ver', estilo: 'neutro', executar: async (r) => ver(r) },
        { rotulo: 'Excluir', estilo: 'perigo', executar: excluir },
      ]}
    />
  );
}
