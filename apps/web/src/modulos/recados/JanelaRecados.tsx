import { useState } from 'react';
import { Janela } from '../../componentes/janela/Janela';
import { Aviso, Botao } from '../../componentes/ui';
import type { Turma } from '../../tipos';
import { DetalheRecado } from './DetalheRecado';
import { GradeRecados } from './GradeRecados';
import { NovoRecado } from './NovoRecado';
import { useRecados } from './useRecados';

type Vista = { nome: 'lista' } | { nome: 'novo' } | { nome: 'ver'; id: string };

export function JanelaRecados({ turma, fechar }: { turma: Turma; fechar: () => void }) {
  const { dados, erro, falha, ocupado, reenviar, excluir, publicado } = useRecados(turma.id);
  const [vista, setVista] = useState<Vista>({ nome: 'lista' });
  const voltar = () => setVista({ nome: 'lista' });
  const aberto = vista.nome === 'ver' ? dados?.find((r) => r.id === vista.id) : undefined;
  const titulos = { lista: `Recados da turma (${dados?.length ?? 0})`, novo: 'Novo recado', ver: 'Recado' };

  return (
    <Janela titulo={titulos[vista.nome]} vista={vista.nome} fechar={fechar}>
      <Aviso erro={falha} />
      {vista.nome === 'lista' && (
        <>
          <Botao type="button" className="sm:w-auto sm:self-end" onClick={() => setVista({ nome: 'novo' })}>Novo recado</Botao>
          <GradeRecados recados={dados} erro={erro} ver={(r) => setVista({ nome: 'ver', id: r.id })} excluir={excluir} />
        </>
      )}
      {vista.nome === 'novo' && (
        <>
          <NovoRecado turmaId={turma.id} publicado={async (r) => { await publicado(r); voltar(); }} />
          <Botao variante="secundario" type="button" className="bg-white" onClick={voltar}>Cancelar</Botao>
        </>
      )}
      {aberto && (
        <>
          <DetalheRecado turmaId={turma.id} recado={aberto} ocupado={ocupado} reenviar={() => reenviar(aberto)} />
          <Botao variante="secundario" type="button" className="bg-white sm:w-auto sm:self-start" onClick={voltar}>Voltar aos recados</Botao>
        </>
      )}
    </Janela>
  );
}
