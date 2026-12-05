import { useNavigate } from 'react-router';
import { AcoesFormulario, AreaTexto, Campo, Marcador } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmarSalvar } from '../../servicos/confirmar';
import type { Curso } from '../../tipos';
import { maiusculas } from '../../utils/texto';
import { PreRequisitos } from './PreRequisitos';

export function FormularioCurso({ curso, outros }: { curso?: Curso; outros: Curso[] }) {
  const navegar = useNavigate();
  const voltar = () => navegar('/cursos');
  const { erro, enviando, enviar } = useEnvio(async (campos, formulario) => {
    const corpo = {
      nome: campos.nome,
      descricao: campos.descricao,
      frequenciaMinima: Number(campos.frequenciaMinima),
      ativo: !('inativar' in campos),
      preRequisitoIds: formulario.getAll('preRequisito'),
    };
    if (!(await confirmarSalvar(`o curso ${maiusculas(campos.nome)}`))) return;
    await api(curso ? `/cursos/${curso.id}` : '/cursos', corpo, curso ? 'PUT' : 'POST');
    avisar(`Curso ${maiusculas(campos.nome)} salvo.`);
    voltar();
  });

  return (
    <form onSubmit={enviar} className="cadastro flex flex-col gap-3">
      <Campo rotulo="Nome do curso" name="nome" defaultValue={curso?.nome} required />
      <AreaTexto rotulo="Descrição (opcional)" name="descricao" defaultValue={curso?.descricao ?? ''} />
      <Campo rotulo="Frequência mínima para o certificado (%)" name="frequenciaMinima" type="number" min={0} max={100}
        defaultValue={curso?.frequenciaMinima ?? 75} required />
      {outros.length > 0 && <PreRequisitos cursos={outros} escolhidos={curso?.preRequisitoIds} />}
      {curso && <Marcador rotulo="Inativar curso (não recebe novas turmas)" name="inativar" defaultChecked={!curso.ativo} />}
      <AcoesFormulario erro={erro} enviando={enviando} cancelar={voltar} />
    </form>
  );
}
