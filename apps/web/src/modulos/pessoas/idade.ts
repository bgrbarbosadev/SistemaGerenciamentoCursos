export function ehMenor(nascimento: string) {
  if (!nascimento) return false;
  const [ano, mes, dia] = nascimento.split('-').map(Number);
  return new Date(ano + 18, mes - 1, dia) > new Date();
}
