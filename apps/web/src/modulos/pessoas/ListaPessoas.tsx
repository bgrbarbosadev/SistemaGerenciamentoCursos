import { Grade } from '../../componentes/grade';
import { Cabecalho, Etiqueta } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { Pessoa } from '../../tipos';
import { CelulaTelefone } from './CelulaTelefone';
import type { Papel } from './papeis';

const situacao = (p: Pessoa) => (!p.ativo ? 'Inativo' : p.menor ? 'Ativo · Menor' : 'Ativo');

export function ListaPessoas({ papel }: { papel: Papel }) {
  const { dados, erro, recarregar } = useDados<Pessoa[]>(`/${papel.rota}`);

  async function excluir(pessoa: Pessoa) {
    if (!(await confirmar({ titulo: `Excluir ${papel.um}`, mensagem: `${pessoa.nomeCompleto} será excluído(a). A exclusão não pode ser desfeita.`, acao: 'Excluir', perigo: true }))) return;
    const { cadastroApagado } = await api<{ cadastroApagado: boolean }>(`/${papel.rota}/${pessoa.id}`, undefined, 'DELETE');
    avisar(cadastroApagado
      ? `${pessoa.nomeCompleto} foi excluído(a).`
      : `${pessoa.nomeCompleto} saiu da lista de ${papel.rota}. O cadastro foi mantido por ter outro perfil.`);
    await recarregar();
  }

  async function reenviar(pessoa: Pessoa) {
    if (!(await confirmar({ titulo: 'Reenviar link de acesso', mensagem: `O link será enviado para ${pessoa.email}.`, acao: 'Reenviar link' }))) return;
    await api(`/pessoas/${pessoa.id}/link-acesso`, undefined, 'POST');
    avisar(`Link de acesso enviado para ${pessoa.email}.`);
  }

  return (
    <>
      <Cabecalho titulo={papel.varios} novo={{ para: `/${papel.rota}/novo`, rotulo: `Novo ${papel.um}` }} />
      <Grade itens={dados} erro={erro} chave={(p) => p.id}
        rotuloBusca="Buscar por nome ou e-mail" textoBusca={(p) => `${p.nomeCompleto} ${p.email}`}
        situacao={{ ativo: (p) => p.ativo }}
        principal={{ titulo: 'Nome', nome: (p) => p.nomeCompleto, detalhe: (p) => p.email }}
        colunas={[
          { titulo: 'Telefone', celula: (p) => <CelulaTelefone telefone={p.telefone} />, resumo: (p) => p.telefone },
          { titulo: 'Situação', celula: (p) => <Etiqueta texto={situacao(p)} destaque={p.ativo} />, resumo: situacao },
        ]}
        acoes={[
          { rotulo: 'Editar', estilo: 'principal', para: (p) => `/${papel.rota}/${p.id}` },
          { rotulo: 'Excluir', estilo: 'perigo', nome: 'id', executar: excluir },
          { rotulo: 'Reenviar link', estilo: 'neutro', nome: 'reenviar', executar: reenviar,
            desativada: (p) => !p.ativo, dica: (p) => (p.ativo ? 'Reenviar link de acesso' : 'Cadastro inativo não tem acesso') },
        ]} />
    </>
  );
}
