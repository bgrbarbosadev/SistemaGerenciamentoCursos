/** Indica se exigir `novos` faria o curso depender, direta ou indiretamente, dele mesmo. */
export function criaCiclo(cursoId: string, novos: string[], ligacoes: { cursoId: string; exigidoId: string }[]): boolean {
  const pendentes = [...novos];
  const vistos = new Set<string>();
  while (pendentes.length) {
    const atual = pendentes.pop()!;
    if (atual === cursoId) return true;
    if (vistos.has(atual)) continue;
    vistos.add(atual);
    pendentes.push(...ligacoes.filter((l) => l.cursoId === atual).map((l) => l.exigidoId));
  }
  return false;
}
