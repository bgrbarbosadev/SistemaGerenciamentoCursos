// O que pode aparecer na tela quando o servidor não inicia. O erro completo fica só nos registros,
// porque pode conter endereços e senhas.
const MENSAGENS_PROPRIAS = ['Variáveis de ambiente ausentes', 'JWT_SECRET precisa'];

export function descreverFalha(erro: unknown) {
  const { message = '', name = 'Erro', code, errorCode } = (erro ?? {}) as Error & { code?: string; errorCode?: string };
  if (MENSAGENS_PROPRIAS.some((inicio) => message.startsWith(inicio))) return message;
  if (code === 'MODULE_NOT_FOUND') return message.split('\n')[0];
  return [name, code ?? errorCode].filter(Boolean).join(' ');
}
