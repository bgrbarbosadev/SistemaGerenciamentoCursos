import { Grade } from '../../componentes/grade';
import type { Pessoa } from '../../tipos';
import { CelulaTelefone } from '../pessoas/CelulaTelefone';

export function GradeDisponiveis({ alunos, matricular }: { alunos?: Pessoa[]; matricular: (aluno: Pessoa) => Promise<void> }) {
  return (
    <Grade
      itens={alunos}
      chave={(a) => a.id}
      rotuloBusca="Buscar aluno pelo nome"
      textoBusca={(a) => a.nomeCompleto}
      principal={{ titulo: 'Aluno', nome: (a) => a.nomeCompleto, detalhe: (a) => a.email }}
      colunas={[{ titulo: 'Telefone', celula: (a) => <CelulaTelefone telefone={a.telefone} />, resumo: (a) => a.telefone }]}
      acoes={[{ rotulo: 'Inserir', estilo: 'principal', nome: 'inserir', executar: matricular }]}
    />
  );
}
