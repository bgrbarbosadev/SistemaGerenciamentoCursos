import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface Assinatura {
  cargo: string;
  /** Nome de quem assina, impresso sob a linha. */
  nome?: string;
  /** Imagem da assinatura; sem ela, sai um traço marcado como exemplo. */
  imagem?: { dados: Buffer; tipo: 'png' | 'jpg' };
}

const ASSINANTES = [
  { arquivo: 'coordenacao', cargo: 'Coordenação da Escola', variavel: 'ASSINATURA_COORDENACAO_NOME' },
  { arquivo: 'pastor', cargo: 'Pastor responsável', variavel: 'ASSINATURA_PASTOR_NOME' },
] as const;

type Variavel = (typeof ASSINANTES)[number]['variavel'];

/**
 * Todos os certificados levam as mesmas assinaturas. As imagens ficam em `<armazenamento>/assinaturas/`
 * (`coordenacao.png` e `pastor.png`, ou `.jpg`), junto dos demais arquivos incluídos no backup.
 * São lidas a cada emissão: trocar o arquivo vale na hora.
 */
export function carregarAssinaturas(armazenamento: string, nome: (variavel: Variavel) => string | undefined): Promise<Assinatura[]> {
  return Promise.all(
    ASSINANTES.map(async ({ arquivo, cargo, variavel }) => {
      const assinatura: Assinatura = { cargo, nome: nome(variavel)?.trim() || undefined };
      for (const tipo of ['png', 'jpg'] as const) {
        try {
          assinatura.imagem = { dados: await readFile(join(armazenamento, 'assinaturas', `${arquivo}.${tipo}`)), tipo };
          break;
        } catch (erro) {
          if ((erro as NodeJS.ErrnoException).code !== 'ENOENT') throw erro;
        }
      }
      return assinatura;
    }),
  );
}
