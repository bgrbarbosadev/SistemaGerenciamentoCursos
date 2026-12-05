import { Acao, Grade } from '../../componentes/grade';
import { Etiqueta } from '../../componentes/ui';
import type { Conteudo } from '../../tipos';
import { TIPOS } from './tipos';

interface Props {
  conteudos?: Conteudo[];
  ver: (conteudo: Conteudo) => void;
  edicao?: { editar: (conteudo: Conteudo) => void; excluir: (conteudo: Conteudo) => Promise<void> };
}

export function GradeConteudos({ conteudos, ver, edicao }: Props) {
  const acoes: Acao<Conteudo>[] = [{ rotulo: 'Ver', estilo: 'neutro', executar: async (c) => ver(c) }];
  if (edicao) {
    acoes.push(
      { rotulo: 'Editar', estilo: 'principal', executar: async (c) => edicao.editar(c) },
      { rotulo: 'Excluir', estilo: 'perigo', executar: edicao.excluir },
    );
  }
  return (
    <Grade
      itens={conteudos}
      chave={(c) => c.id}
      rotuloBusca="Buscar por título"
      textoBusca={(c) => c.titulo}
      principal={{ titulo: 'Título', nome: (c) => c.titulo, detalhe: (c) => c.arquivo?.nome ?? c.link ?? '' }}
      colunas={[{ titulo: 'Tipo', celula: (c) => <Etiqueta texto={TIPOS[c.tipo]} destaque={false} />, resumo: (c) => TIPOS[c.tipo] }]}
      acoes={acoes}
    />
  );
}
