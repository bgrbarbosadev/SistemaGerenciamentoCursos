import { SetMetadata } from '@nestjs/common';

export const PUBLICO = 'publico';
/** Libera a rota sem login. Sem este decorator, toda rota exige sessão. */
export const Publico = () => SetMetadata(PUBLICO, true);
