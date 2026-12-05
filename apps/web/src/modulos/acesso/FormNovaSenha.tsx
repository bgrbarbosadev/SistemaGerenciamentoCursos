import { Aviso, Botao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';

interface Props {
  rotuloBotao: string;
  /** Recebe a senha já conferida com a repetição. */
  gravar: (senha: string) => Promise<void>;
}

/** Senha nova digitada duas vezes: usada no link de acesso e na troca da senha provisória. */
export function FormNovaSenha({ rotuloBotao, gravar }: Props) {
  const { erro, enviando, enviar } = useEnvio(async ({ senha, confirmacao }) => {
    if (senha !== confirmacao) throw new Error('As senhas não são iguais');
    await gravar(senha);
  });

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <label>Nova senha (mínimo de 8 caracteres)<input className="campo" name="senha" type="password" autoComplete="new-password" minLength={8} required /></label>
      <label>Repita a senha<input className="campo" name="confirmacao" type="password" autoComplete="new-password" minLength={8} required /></label>
      <Aviso erro={erro} />
      <Botao disabled={enviando}>{rotuloBotao}</Botao>
    </form>
  );
}
