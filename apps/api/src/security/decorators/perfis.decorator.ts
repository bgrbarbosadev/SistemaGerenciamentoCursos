import { SetMetadata } from '@nestjs/common';
import type { Perfil } from '../usuario.entity';

export const PERFIS = 'perfis';
export const Perfis = (...perfis: Perfil[]) => SetMetadata(PERFIS, perfis);
