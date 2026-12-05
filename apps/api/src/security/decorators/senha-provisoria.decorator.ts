import { SetMetadata } from '@nestjs/common';

export const SENHA_PROVISORIA = 'senhaProvisoria';

/** Libera a rota para quem ainda está com a senha provisória. */
export const AceitaSenhaProvisoria = () => SetMetadata(SENHA_PROVISORIA, true);
