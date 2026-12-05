import { Moldura } from '../../componentes/layout/Moldura';
import { Botao } from '../../componentes/ui';
import { api, Usuario } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { FormNovaSenha } from './FormNovaSenha';

/** Primeiro acesso com senha provisória: o sistema só abre depois que a pessoa cria a própria senha. */
export function TrocarSenha({ usuario, concluir, sair }: { usuario: Usuario; concluir: (u: Usuario) => void; sair: () => void }) {
  return (
    <Moldura titulo="Troque sua senha" semSobre={!usuario.perfis.includes('SECRETARIA')}>
      <p className="text-center text-slate-600">{usuario.nome}, sua senha é provisória. Crie uma nova para continuar.</p>
      <FormNovaSenha rotuloBotao="Salvar nova senha" gravar={async (senha) => {
        const atualizado = await api<Usuario>('/auth/trocar-senha', { senha });
        avisar('Senha alterada.');
        concluir(atualizado);
      }} />
      <Botao variante="ligacao" type="button" onClick={sair}>Sair</Botao>
    </Moldura>
  );
}
