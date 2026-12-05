import { Grade } from '../../componentes/grade';
import { Etiqueta } from '../../componentes/ui';
import { acaoImprimirCertificado } from '../../servicos/certificado';
import type { Matricula } from '../../tipos';
import { CelulaTelefone } from '../pessoas/CelulaTelefone';

const SITUACOES = { CURSANDO: 'Cursando', CONCLUIDO: 'Concluído', DESISTENTE: 'Cancelada' };

interface Props {
  matriculas?: Matricula[];
  aberta: boolean;
  cancelar: (matricula: Matricula) => Promise<void>;
}

export function GradeMatriculados({ matriculas, aberta, cancelar }: Props) {
  const situacao = (m: Matricula) => (!aberta && m.situacao === 'CURSANDO' ? 'Não concluiu' : SITUACOES[m.situacao]);

  return (
    <Grade
      itens={matriculas}
      chave={(m) => m.id}
      rotuloBusca="Buscar na turma por nome ou e-mail"
      textoBusca={(m) => `${m.alunoNome} ${m.alunoEmail}`}
      /* Inativas são as matrículas canceladas. */
      situacao={{ ativo: (m) => m.situacao !== 'DESISTENTE', feminino: true }}
      principal={{ titulo: 'Aluno', nome: (m) => m.alunoNome, detalhe: (m) => m.alunoEmail }}
      colunas={[
        { titulo: 'Telefone', celula: (m) => <CelulaTelefone telefone={m.alunoTelefone} />, resumo: (m) => m.alunoTelefone },
        { titulo: 'Situação', celula: (m) => <Etiqueta texto={situacao(m)} destaque={m.situacao !== 'DESISTENTE'} />, resumo: situacao },
      ]}
      /* Turma aberta: cancelar matrícula. Encerrada: certificado de quem cumpriu a presença. */
      acoes={aberta
        ? [{
            rotulo: 'Cancelar matrícula',
            estilo: 'perigo',
            nome: 'cancelar',
            executar: cancelar,
            desativada: (m) => m.situacao !== 'CURSANDO',
            dica: (m) => (m.situacao === 'DESISTENTE' ? 'Matrícula já cancelada' : ''),
          }]
        : [acaoImprimirCertificado<Matricula>((m) => m.id, (m) =>
            m.situacao === 'CONCLUIDO' ? '' : m.situacao === 'DESISTENTE' ? 'Matrícula cancelada' : 'Não atingiu a frequência mínima')]}
    />
  );
}
