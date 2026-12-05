import type { Matricula } from '../matricula.entity';

export type MatriculaRespostaDto = Matricula;
export type MatriculaCriadaDto = Matricula & { emailEnviado: boolean };
