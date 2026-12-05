import { useState } from 'react';
import { Janela } from '../../componentes/janela/Janela';
import { Aviso, Botao, Cartao } from '../../componentes/ui';
import { useDados } from '../../hooks/useDados';
import type { Conteudo, Turma } from '../../tipos';
import { CopiarConteudo } from './CopiarConteudo';
import { CorpoDoConteudo } from './CorpoDoConteudo';
import { excluirConteudo } from './excluirConteudo';
import { FormularioConteudo } from './FormularioConteudo';
import { GradeConteudos } from './GradeConteudos';

type Vista = { nome: 'lista' } | { nome: 'novo' } | { nome: 'ver' | 'editar'; conteudo: Conteudo };

export function JanelaConteudo({ turma, fechar }: { turma: Turma; fechar: () => void }) {
  const { dados, erro, recarregar } = useDados<Conteudo[]>(`/turmas/${turma.id}/conteudos`);
  const [vista, setVista] = useState<Vista>({ nome: 'lista' });
  const editavel = turma.situacao === 'ABERTA';
  const voltar = () => setVista({ nome: 'lista' });
  const concluir = async () => {
    await recarregar();
    voltar();
  };

  async function excluir(c: Conteudo) {
    if (await excluirConteudo(c)) await recarregar();
  }

  const titulos = { lista: `Conteúdo da turma (${dados?.length ?? 0})`, novo: 'Adicionar conteúdo', ver: 'Conteúdo', editar: 'Editar conteúdo' };

  return (
    <Janela titulo={titulos[vista.nome]} vista={vista.nome} fechar={fechar}>
      <Aviso erro={erro} />
      {vista.nome === 'lista' && (
        <>
          {editavel && <Botao type="button" className="sm:w-auto sm:self-end" onClick={() => setVista({ nome: 'novo' })}>Adicionar conteúdo</Botao>}
          <GradeConteudos conteudos={dados} ver={(conteudo) => setVista({ nome: 'ver', conteudo })}
            edicao={editavel ? { editar: (conteudo) => setVista({ nome: 'editar', conteudo }), excluir } : undefined} />
          {editavel && <CopiarConteudo turmaId={turma.id} copiado={recarregar} />}
        </>
      )}
      {vista.nome === 'novo' && <FormularioConteudo turmaId={turma.id} concluir={concluir} cancelar={voltar} />}
      {vista.nome === 'editar' && <FormularioConteudo turmaId={turma.id} conteudo={vista.conteudo} concluir={concluir} cancelar={voltar} />}
      {vista.nome === 'ver' && (
        <>
          <Cartao como="article" className="flex flex-col gap-2 p-3">
            <h3 className="font-medium">{vista.conteudo.titulo}</h3>
            <CorpoDoConteudo conteudo={vista.conteudo} />
          </Cartao>
          <Botao variante="secundario" type="button" className="bg-white sm:w-auto sm:self-start" onClick={voltar}>Voltar ao conteúdo</Botao>
        </>
      )}
    </Janela>
  );
}
