/** Entrega o arquivo ao navegador, que o salva no aparelho. */
export function baixarBackup(nome: string) {
  const link = document.createElement('a');
  link.href = `/api/backup/${nome}`;
  link.download = nome;
  link.click();
}
