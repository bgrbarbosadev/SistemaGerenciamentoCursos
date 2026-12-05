import { enderecoCertificado } from '../../servicos/certificado';
import type { Certificado } from '../../tipos';

export function MeusCertificados({ certificados }: { certificados: Certificado[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">Meus certificados</h2>
      <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
        {certificados.map((c) => (
          <li key={c.matriculaId} className="flex items-center justify-between gap-3 p-3">
            <span>
              <span className="block font-medium">{c.nomeCurso}</span>
              <span className="text-sm text-slate-500">{c.turma} · concluído em {c.dataConclusao}</span>
            </span>
            <a className="ligacao" href={enderecoCertificado(c.matriculaId)} download>Baixar</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
