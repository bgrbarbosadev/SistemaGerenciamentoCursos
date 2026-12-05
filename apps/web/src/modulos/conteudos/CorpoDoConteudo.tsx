import type { Conteudo } from '../../tipos';
import { tamanhoDeArquivo } from '../../utils/texto';
import { LinkDoConteudo } from './LinkDoConteudo';

export function CorpoDoConteudo({ conteudo: c }: { conteudo: Conteudo }) {
  return (
    <>
      {c.texto && <p className="whitespace-pre-wrap break-words">{c.texto}</p>}
      {c.link && <LinkDoConteudo link={c.link} titulo={c.titulo} video={c.tipo === 'VIDEO'} />}
      {c.arquivo && (
        <a className="ligacao break-words" href={`/api/conteudos/${c.id}/arquivo`} download>
          Baixar {c.arquivo.nome} ({tamanhoDeArquivo(c.arquivo.tamanho)})
        </a>
      )}
    </>
  );
}
