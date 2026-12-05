import { api } from './api';

/**
 * Manda o arquivo para o servidor. Publicado na Vercel, o navegador envia direto ao armazenamento (lá o servidor
 * não recebe arquivos grandes) e o pedido leva só a referência; no computador, o arquivo vai no próprio pedido.
 */
export async function enviarComArquivo<T>(rota: string, formulario: FormData, finalidade: 'conteudo' | 'backup'): Promise<T> {
  const arquivo = formulario.get('arquivo');
  if (!(arquivo instanceof File) || !arquivo.name) return api<T>(rota, formulario);
  const { envioDireto, pasta } = await api<{ envioDireto: boolean; pasta: string }>('/armazenamento');
  if (!envioDireto) return api<T>(rota, formulario);

  const { upload } = await import('@vercel/blob/client');
  const enviado = await upload(`${pasta}${crypto.randomUUID()}`, arquivo, {
    access: 'private',
    handleUploadUrl: '/api/armazenamento/envio',
    clientPayload: finalidade,
    multipart: arquivo.size > 8 * 1024 * 1024,
  });
  formulario.delete('arquivo');
  const campos = Object.fromEntries(formulario) as Record<string, string>;
  return api<T>(rota, { ...campos, chaveEnvio: enviado.pathname, ...(finalidade === 'conteudo' && { nomeArquivo: arquivo.name }) });
}
