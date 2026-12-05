/** Mostra o link e, quando for um vídeo do YouTube identificável, o player. */
export function LinkDoConteudo({ link, titulo, video }: { link: string; titulo: string; video: boolean }) {
  const id = video ? link.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1] : undefined;
  return (
    <>
      {id && (
        <iframe className="aspect-video w-full rounded-md" title={titulo} loading="lazy" allowFullScreen
          src={`https://www.youtube-nocookie.com/embed/${id}`} referrerPolicy="strict-origin-when-cross-origin" />
      )}
      <a className="ligacao break-all" href={link} target="_blank" rel="noopener noreferrer">{video ? 'Abrir no YouTube' : link}</a>
    </>
  );
}
