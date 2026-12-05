import { useState } from 'react';
import { Aviso, Botao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import { baixarBackup } from './baixarBackup';
import { SenhaDoBackupNovo } from './SenhaDoBackupNovo';

export function FazerBackup({ senhaConfigurada }: { senhaConfigurada: boolean }) {
  const [versao, setVersao] = useState(0);

  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    if (!senhaConfigurada && campos.senha !== campos.repetida) throw new Error('As duas senhas não são iguais.');
    if (!(await confirmar({ titulo: 'Fazer backup', mensagem: 'Será criada uma cópia criptografada do banco de dados e dos arquivos enviados.', acao: 'Fazer backup' }))) return;
    const { nome } = await api<{ nome: string }>('/backup', senhaConfigurada ? {} : { senha: campos.senha });
    baixarBackup(nome);
    avisar(`Backup criado: ${nome}. Guarde o arquivo baixado fora deste computador.`);
    setVersao((v) => v + 1); // limpa as senhas
  });

  return (
    <form key={versao} onSubmit={enviar} className="flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-4">
      <p className="text-slate-600">Cópia criptografada do banco de dados e dos arquivos enviados. O arquivo é baixado ao terminar.</p>
      {!senhaConfigurada && <SenhaDoBackupNovo />}
      <Aviso erro={erro} />
      <Botao className="sm:w-auto sm:self-end" disabled={enviando}>{enviando ? 'Gerando…' : 'Fazer backup agora'}</Botao>
    </form>
  );
}
