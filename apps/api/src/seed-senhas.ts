import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './commons/database/prisma.service';
import { gerarHashSenha } from './security/senha';

/**
 * SOMENTE PARA TESTES: dá a senha provisória 123456 a todos os alunos e professores. No primeiro acesso
 * o sistema exige uma nova senha. Contas da secretaria não são alteradas.
 */
const PROVISORIA = '123456';

async function semear() {
  if (process.env.NODE_ENV !== 'development') throw new Error('A senha de teste só pode ser aplicada em desenvolvimento');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  try {
    const prisma = app.get(PrismaService);
    const pessoas = await prisma.pessoa.findMany({
      where: { OR: [{ ehAluno: true }, { ehProfessor: true }] },
      include: { usuario: true },
    });
    const criados = { alteradas: 0, secretariaMantida: 0 };
    for (const { id, email, usuario } of pessoas) {
      if (usuario?.ehSecretaria) {
        criados.secretariaMantida++;
        continue;
      }
      const senha = { senhaHash: await gerarHashSenha(PROVISORIA), trocarSenha: true };
      await prisma.usuario.upsert({
        where: { pessoaId: id },
        create: { pessoaId: id, email, ...senha },
        update: { ...senha, versaoSessao: { increment: 1 }, tokens: { deleteMany: {} } },
      });
      criados.alteradas++;
    }
    console.log(`Senha provisória ${PROVISORIA} aplicada:`, criados);
  } finally {
    await app.close();
  }
}

semear().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
