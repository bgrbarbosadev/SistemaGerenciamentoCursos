import { useState } from 'react';
import { Janela } from '../../componentes/janela/Janela';
import { Aviso } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Certificado, ListaPresenca, Turma } from '../../tipos';
import { CertificadosLiberados } from './CertificadosLiberados';
import { EnvioCertificados } from './EnvioCertificados';
import { PreviaEncerramento } from './PreviaEncerramento';

interface Props {
  turma: Turma;
  aoMudar: () => Promise<unknown>;
  fechar: () => void;
}

export function JanelaEncerramento({ turma: { id }, aoMudar, fechar }: Props) {
  const turma = useDados<Turma>(`/turmas/${id}`);
  const lista = useDados<ListaPresenca>(`/turmas/${id}/presencas`);
  const certificados = useDados<Certificado[]>(`/certificados/turmas/${id}`);
  const recarregar = () => Promise.all([turma.recarregar(), lista.recarregar(), certificados.recarregar(), aoMudar()]);
  const [enviando, setEnviando] = useState(false);
  const encerrada = turma.dados?.situacao === 'ENCERRADA';

  return (
    <Janela titulo={!encerrada ? 'Encerrar turma' : enviando ? 'Enviar certificados' : `Certificados liberados (${certificados.dados?.length ?? 0})`}
      vista={enviando ? 'envio' : 'lista'} fechar={fechar}>
      <Aviso erro={turma.erro || lista.erro || certificados.erro} />
      {turma.dados && !encerrada && lista.dados && <PreviaEncerramento turmaId={id} lista={lista.dados} encerrada={recarregar} />}
      {encerrada && !enviando && (
        <CertificadosLiberados turmaId={id} certificados={certificados.dados} reaberta={recarregar} enviar={() => setEnviando(true)} />
      )}
      {encerrada && enviando && turma.dados && <EnvioCertificados turma={turma.dados} voltar={() => setEnviando(false)} />}
    </Janela>
  );
}
