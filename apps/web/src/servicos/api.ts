export type Perfil = 'SECRETARIA' | 'PROFESSOR' | 'ALUNO';

export interface Usuario {
  nome: string;
  email: string;
  perfis: Perfil[];
  trocarSenha: boolean;
}

export class ErroApi extends Error {
  constructor(mensagem: string, readonly status: number, readonly codigo?: string) {
    super(mensagem);
  }
}

export async function api<T>(caminho: string, corpo?: unknown, metodo = corpo ? 'POST' : 'GET'): Promise<T> {
  const arquivo = corpo instanceof FormData;
  const resposta = await fetch(`/api${caminho}`, {
    method: metodo,
    // Em envios de arquivo, o navegador define o cabeçalho sozinho.
    headers: corpo && !arquivo ? { 'Content-Type': 'application/json' } : undefined,
    body: arquivo ? corpo : corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = resposta.status === 204 ? undefined : await resposta.json().catch(() => undefined);
  if (!resposta.ok) {
    // Sessão expirada no meio do uso: volta para o login.
    if (resposta.status === 401 && !caminho.startsWith('/auth/')) window.location.assign('/entrar');
    const mensagem =
      resposta.status === 429
        ? 'Muitas tentativas. Aguarde um minuto.'
        : resposta.status === 413
          ? 'O arquivo passa de 20 MB.'
          : ((Array.isArray(dados?.message) ? dados.message.join('. ') : dados?.message) ??
          'Não foi possível concluir. Tente novamente.');
    throw new ErroApi(mensagem, resposta.status, dados?.codigo);
  }
  return dados as T;
}
