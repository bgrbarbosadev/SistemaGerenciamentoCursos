// Backup e restauração pela linha de comando. Uso: npm run backup | npm run restaurar -- <arquivo> --confirmar
import { NestFactory } from '@nestjs/core';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { AppModule } from './app.module';
import { BackupRepository } from './modules/backup/backup.repository';
import { RestauracaoRepository } from './modules/backup/restauracao.repository';

async function executar() {
  const [acao, arquivo, confirmacao] = process.argv.slice(2);
  if (acao === 'restaurar' && (!arquivo || confirmacao !== '--confirmar')) {
    throw new Error('Uso: npm run restaurar -- caminho/do/backup.bin --confirmar (substitui todos os dados atuais)');
  }
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  try {
    const senha = process.env.BACKUP_SENHA ?? '';
    if (senha.length < 12) throw new Error('Defina BACKUP_SENHA (ao menos 12 caracteres) em apps/api/.env');
    const backups = app.get(BackupRepository, { strict: false });
    if (acao !== 'restaurar') {
      console.log(`Backup criado: ${await backups.criar(senha)}`);
      return;
    }
    const restauracao = app.get(RestauracaoRepository, { strict: false });
    // O npm roda o comando em apps/api: o caminho vale a partir de onde foi digitado.
    const pacote = await restauracao.abrir(await readFile(resolve(process.env.INIT_CWD ?? '.', arquivo)), senha);
    console.log(`Estado atual guardado em ${await backups.criar(senha)}`);
    await restauracao.aplicar(pacote);
    console.log('Restaurado.');
  } finally {
    await app.close();
  }
}

executar().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
});
