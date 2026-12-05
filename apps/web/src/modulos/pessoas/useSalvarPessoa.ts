import { useEnvio } from '../../hooks/useEnvio';
import { api, ErroApi } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar, confirmarSalvar } from '../../servicos/confirmar';
import type { Pessoa } from '../../tipos';
import { maiusculas } from '../../utils/texto';
import type { Papel } from './papeis';

interface Opcoes {
  papel: Papel;
  pessoa?: Pessoa;
  recarregar: () => Promise<void>;
  concluir: () => void;
}

type Corpo = Record<string, unknown>;

/** Grava o cadastro (novo ou alterado), com a situação e o envio do link de acesso. */
export function useSalvarPessoa({ papel, pessoa, recarregar, concluir }: Opcoes) {
  async function alterar(corpo: Corpo, ativo: boolean) {
    let salva = await api<Pessoa>(`/${papel.rota}/${pessoa!.id}`, corpo, 'PUT');
    if (ativo === salva.ativo) return salva;
    try {
      salva = await api<Pessoa>(`/${papel.rota}/${pessoa!.id}/situacao`, { ativo }, 'PATCH');
    } catch (falha) {
      await recarregar();
      throw new Error(`Os dados foram salvos, mas a situação não mudou. ${(falha as Error).message}`);
    }
    return salva;
  }

  /** Devolve indefinido se a pessoa desistir de usar um cadastro que já existe. */
  async function criar(corpo: Corpo) {
    try {
      return await api<Pessoa>(`/${papel.rota}`, corpo);
    } catch (falha) {
      if (!(falha instanceof ErroApi && falha.codigo === 'CADASTRO_EXISTENTE')) throw falha;
      if (!(await confirmar({ titulo: 'Cadastro já existente', mensagem: `${falha.message} Os dados preenchidos substituirão os atuais.`, acao: 'Usar o mesmo cadastro' }))) return undefined;
      return api<Pessoa>(`/${papel.rota}`, { ...corpo, vincularExistente: true });
    }
  }

  return useEnvio(async ({ inativar, ...campos }) => {
    const corpo = { ...campos, telefoneWhatsapp: 'telefoneWhatsapp' in campos, consentimento: 'consentimento' in campos };
    const envio = pessoa ? '' : ` O link de acesso será enviado para ${campos.email}.`;
    if (!(await confirmarSalvar(`o cadastro de ${maiusculas(campos.nomeCompleto)}`, envio))) return;
    const salva = pessoa ? await alterar(corpo, !inativar) : await criar(corpo);
    if (!salva) return;
    const salvo = `Cadastro de ${salva.nomeCompleto} salvo.`;
    if (!pessoa && salva.ativo) await avisarComLink(salvo, salva);
    else avisar(salvo);
    concluir();
  });
}

/** Em cadastro novo, o link de acesso segue sozinho. Uma falha no e-mail não desfaz o cadastro. */
async function avisarComLink(salvo: string, pessoa: Pessoa) {
  try {
    await api(`/pessoas/${pessoa.id}/link-acesso`, undefined, 'POST');
    avisar(`${salvo} Link de acesso enviado para ${pessoa.email}.`);
  } catch (falha) {
    avisar(`${salvo} O link de acesso não foi enviado (${(falha as Error).message}). Use "Reenviar link" na lista.`, 'atencao');
  }
}
