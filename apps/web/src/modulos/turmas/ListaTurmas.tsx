import { Grade } from '../../componentes/grade';
import { Cabecalho, Etiqueta } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { Turma } from '../../tipos';

const situacao = (t: Turma) => (t.situacao === 'ENCERRADA' ? 'Encerrada' : 'Aberta');

export function ListaTurmas() {
  const { dados, erro, recarregar } = useDados<Turma[]>('/turmas');

  async function excluir(turma: Turma) {
    const nome = `${turma.cursoNome} · ${turma.nome}`;
    if (!(await confirmar({ titulo: 'Excluir turma', mensagem: `A turma ${nome} será excluída. A exclusão não pode ser desfeita.`, acao: 'Excluir', perigo: true }))) return;
    await api(`/turmas/${turma.id}`, undefined, 'DELETE');
    avisar(`Turma ${nome} excluída.`);
    await recarregar();
  }

  return (
    <>
      <Cabecalho titulo="Turmas" novo={{ para: '/turmas/novo', rotulo: 'Nova turma' }} />
      <Grade itens={dados} erro={erro} chave={(t) => t.id}
        rotuloBusca="Buscar por curso, semestre ou professor" textoBusca={(t) => `${t.cursoNome} ${t.nome} ${t.professorNome}`}
        situacao={{ ativo: (t) => t.situacao === 'ABERTA', feminino: true }}
        principal={{ titulo: 'Turma', nome: (t) => t.cursoNome, detalhe: (t) => t.nome }}
        colunas={[
          { titulo: 'Professor', celula: (t) => <span className="text-xs">{t.professorNome}</span>, resumo: (t) => t.professorNome },
          { titulo: 'Situação', celula: (t) => <Etiqueta texto={situacao(t)} destaque={t.situacao === 'ABERTA'} />, resumo: situacao },
        ]}
        acoes={[
          { rotulo: 'Detalhes', estilo: 'neutro', para: (t) => `/turmas/${t.id}` },
          { rotulo: 'Editar', estilo: 'principal', para: (t) => `/turmas/${t.id}/editar` },
          { rotulo: 'Excluir', estilo: 'perigo', nome: 'id', executar: excluir },
        ]} />
    </>
  );
}
