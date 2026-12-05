// Gera os ícones genéricos do aplicativo (cruz sobre fundo azul). Rodar: node scripts/gerar-icones.mjs
// Para usar um logotipo próprio, substitua os arquivos PNG em apps/web/public mantendo nomes e tamanhos.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const pasta = fileURLToPath(new URL('../apps/web/public/', import.meta.url));
const AZUL = [23, 37, 84];
const DOURADO = [201, 167, 94];

function bloco(tipo, dados) {
  const corpo = Buffer.concat([Buffer.from(tipo), dados]);
  const saida = Buffer.alloc(corpo.length + 8);
  saida.writeUInt32BE(dados.length, 0);
  corpo.copy(saida, 4);
  saida.writeUInt32BE(crc32(corpo), corpo.length + 4);
  return saida;
}

function png(lado) {
  const linhas = Buffer.alloc((lado * 3 + 1) * lado);
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const [u, v] = [x / lado, y / lado];
      // A cruz fica dentro da área segura dos ícones recortados pelo Android.
      const cruz = (u > 0.445 && u < 0.555 && v > 0.24 && v < 0.76) || (u > 0.32 && u < 0.68 && v > 0.37 && v < 0.48);
      linhas.set(cruz ? DOURADO : AZUL, y * (lado * 3 + 1) + 1 + x * 3);
    }
  }
  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(lado, 0);
  cabecalho.writeUInt32BE(lado, 4);
  cabecalho.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', cabecalho),
    bloco('IDAT', deflateSync(linhas)),
    bloco('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(pasta, { recursive: true });
for (const [nome, lado] of [['icone-192.png', 192], ['icone-512.png', 512], ['apple-touch-icon.png', 180], ['favicon.png', 48]]) {
  writeFileSync(pasta + nome, png(lado));
}
console.log('Ícones gerados em apps/web/public');
