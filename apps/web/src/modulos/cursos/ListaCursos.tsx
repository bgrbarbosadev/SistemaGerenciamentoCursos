import { Grade } from '../../componentes/grade';
import { Cabecalho, Etiqueta } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { Curso } from '../../tipos';

const situacao = (c: Curso) => (c.ativo ? 'Ativo' : 'Inativo');

export function ListaCursos() {
  const { dados, erro, recarregar } = useDados<Curso[]>('/cursos');

  async function excluir(curso: Curso) {
    if (!(await confirmar({ titulo: 'Excluir curso', mensagem: `O curso ${curso.nome} será excluído. A exclusão não pode ser desfeita.`, acao: 'Excluir', perigo: true }))) return;
    await api(`/cursos/${curso.id}`, undefined, 'DELETE');
    avisar(`Curso ${curso.nome} excluído.`);
    await recarregar();
  }

  const exigidos = (curso: Curso) => curso.preRequisitoIds.map((id) => dados?.find((c) => c.id === id)?.nome).filter(Boolean).join(', ');

  return (
    <>
      <Cabecalho titulo="Cursos" novo={{ para: '/cursos/novo', rotulo: 'Novo curso' }} />
      <Grade itens={dados} erro={erro} chave={(c) => c.id} rotuloBusca="Buscar curso" textoBusca={(c) => c.nome}
        situacao={{ ativo: (c) => c.ativo }}
        principal={{ titulo: 'Curso', nome: (c) => c.nome,
          detalhe: (c) => <span className="line-clamp-1">{exigidos(c) ? `Pré-requisito: ${exigidos(c)}` : 'Sem pré-requisito'}</span> }}
        colunas={[
          { titulo: 'Frequência mínima', celula: (c) => `${c.frequenciaMinima}%`, resumo: (c) => `Mínimo ${c.frequenciaMinima}%` },
          { titulo: 'Situação', celula: (c) => <Etiqueta texto={situacao(c)} destaque={c.ativo} />, resumo: situacao },
        ]}
        acoes={[
          { rotulo: 'Editar', estilo: 'principal', para: (c) => `/cursos/${c.id}` },
          { rotulo: 'Excluir', estilo: 'perigo', nome: 'id', executar: excluir },
        ]} />
    </>
  );
}
