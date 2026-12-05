/** Resultado do envio por e-mail: uma falha não interrompe os demais. */
export interface EnvioCertificadoDto {
  enviados: number;
  /** Nomes de quem não recebeu. */
  falhas: string[];
}
