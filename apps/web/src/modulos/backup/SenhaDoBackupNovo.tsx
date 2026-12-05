import { Campo } from '../../componentes/ui';

export function SenhaDoBackupNovo() {
  return (
    <>
      <p className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        Escolha uma senha e guarde-a fora do computador: <strong>sem ela o backup não abre</strong>, e ela não pode ser recuperada.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo rotulo="Senha do backup (mínimo 12 caracteres)" name="senha" type="password" minLength={12} autoComplete="new-password" required />
        <Campo rotulo="Repita a senha" name="repetida" type="password" minLength={12} autoComplete="new-password" required />
      </div>
    </>
  );
}
