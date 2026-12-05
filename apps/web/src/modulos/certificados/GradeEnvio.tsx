import { Grade } from '../../componentes/grade';
import type { Matricula, Turma } from '../../tipos';
import { CelulaTelefone } from '../pessoas/CelulaTelefone';
import { enviarPorWhatsapp } from './envio';

interface Props {
  turma: Turma;
  aprovados?: Matricula[];
  erro: string;
  enviarEmail: (matricula: Matricula) => Promise<void>;
}

export function GradeEnvio({ turma, aprovados, erro, enviarEmail }: Props) {
  return (
    <Grade
      itens={aprovados}
      chave={(m) => m.id}
      rotuloBusca="Buscar aluno pelo nome"
      textoBusca={(m) => m.alunoNome}
      erro={erro}
      principal={{ titulo: 'Aluno', nome: (m) => m.alunoNome, detalhe: (m) => m.alunoEmail }}
      colunas={[{ titulo: 'Telefone', celula: (m) => <CelulaTelefone telefone={m.alunoTelefone} />, resumo: (m) => m.alunoTelefone }]}
      acoes={[
        { rotulo: 'E-mail', estilo: 'principal', nome: 'email', executar: enviarEmail },
        {
          rotulo: 'WhatsApp',
          estilo: 'neutro',
          nome: 'whatsapp',
          executar: async (m) => enviarPorWhatsapp(m, turma),
          desativada: (m) => !m.alunoWhatsapp,
          dica: (m) => (m.alunoWhatsapp ? '' : 'O telefone não está marcado como WhatsApp'),
        },
      ]}
    />
  );
}
