import { Aviso, Botao } from '../../componentes/ui';
import { useAcao } from '../../hooks/useAcao';
import { useDados } from '../../hooks/useDados';
import { api } from '../../servicos/api';
import { confirmar } from '../../servicos/confirmar';
import type { Matricula, Turma } from '../../tipos';
import { enviarPorEmail, Resultado, informarEnvio } from './envio';
import { GradeEnvio } from './GradeEnvio';

export function EnvioCertificados({ turma, voltar }: { turma: Turma; voltar: () => void }) {
  const matriculas = useDados<Matricula[]>(`/matriculas?turmaId=${turma.id}`);
  const aprovados = matriculas.dados?.filter((m) => m.situacao === 'CONCLUIDO');
  const { falha, ocupado, executar } = useAcao('Falha ao enviar');

  async function enviarATodos() {
    const total = aprovados!.length;
    if (!(await confirmar({ titulo: 'Enviar certificados', mensagem: `Enviar por e-mail o certificado a ${total} aluno(s) aprovado(s)?`, acao: 'Enviar' }))) return;
    await executar(async () => informarEnvio(await api<Resultado>(`/certificados/turmas/${turma.id}/enviar`, undefined, 'POST')));
  }

  return (
    <>
      <Botao type="button" className="sm:w-auto sm:self-end" onClick={enviarATodos} disabled={ocupado || !aprovados?.length}>
        {ocupado ? 'Enviando…' : 'Enviar a todos por e-mail'}
      </Botao>
      <p className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
        No WhatsApp o envio é um aluno por vez: o certificado é baixado e a conversa abre com a mensagem pronta. Anexe o arquivo baixado e envie.
      </p>
      <Aviso erro={falha} />
      <GradeEnvio turma={turma} aprovados={aprovados} erro={matriculas.erro} enviarEmail={enviarPorEmail} />
      <Botao variante="secundario" type="button" className="bg-white sm:w-auto sm:self-start" onClick={voltar}>Voltar aos certificados</Botao>
    </>
  );
}
