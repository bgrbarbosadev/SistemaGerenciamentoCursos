import { Grade } from '../../componentes/grade';
import { Aviso, Botao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { acaoImprimirCertificado } from '../../servicos/certificado';
import { confirmar } from '../../servicos/confirmar';
import type { Certificado } from '../../tipos';

interface Props {
  turmaId: string;
  certificados?: Certificado[];
  reaberta: () => Promise<unknown>;
  enviar: () => void;
}

/** Turma encerrada: imprimir, enviar ou reabrir. */
export function CertificadosLiberados({ turmaId, certificados, reaberta, enviar }: Props) {
  const reabrir = useEnvio(async () => {
    if (!(await confirmar({ titulo: 'Reabrir turma', mensagem: 'Os certificados deixam de ficar disponíveis até um novo encerramento.', acao: 'Reabrir turma' }))) return;
    await api(`/turmas/${turmaId}/reabrir`, undefined, 'POST');
    avisar('Turma reaberta.');
    await reaberta();
  });

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <form onSubmit={reabrir.enviar}>
          <Botao variante="secundario" className="bg-white sm:w-auto" disabled={reabrir.enviando}>Reabrir turma</Botao>
        </form>
        <Botao type="button" className="sm:w-auto" onClick={enviar} disabled={!certificados?.length}>Enviar certificados</Botao>
      </div>
      <Aviso erro={reabrir.erro} />
      <Grade
        itens={certificados}
        chave={(c) => c.matriculaId}
        rotuloBusca="Buscar aluno pelo nome"
        textoBusca={(c) => c.nomeAluno}
        principal={{ titulo: 'Aluno', nome: (c) => c.nomeAluno, detalhe: () => '' }}
        colunas={[]}
        acoes={[acaoImprimirCertificado<Certificado>((c) => c.matriculaId)]}
      />
    </>
  );
}
