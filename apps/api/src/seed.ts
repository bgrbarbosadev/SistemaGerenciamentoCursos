import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './commons/database/prisma.service';
import { maiusculas } from './commons/validadores/texto';
import { AuthService } from './security/auth.service';
import { UsuarioRepository } from './security/usuario.repository';

/** Cria o primeiro usuário da secretaria e envia o link de primeiro acesso. */
async function semear() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  try {
    const nome = process.env.SECRETARIA_NOME?.trim();
    const email = process.env.SECRETARIA_EMAIL?.trim().toLowerCase();
    if (!nome || !email) throw new Error('Preencha SECRETARIA_NOME e SECRETARIA_EMAIL no arquivo .env');

    const prisma = app.get(PrismaService);
    if (!(await prisma.usuario.findUnique({ where: { email } }))) {
      await prisma.pessoa.create({
        data: { nomeCompleto: maiusculas(nome), email, telefone: '', usuario: { create: { email, ehSecretaria: true } } },
      });
    }
    const usuario = await app.get(UsuarioRepository).porEmail(email);
    if (!usuario?.ehSecretaria) throw new Error('Este e-mail pertence a um usuário que não é da secretaria');
    if (usuario.senhaHash) console.log('Usuário já ativo. Use "Esqueci minha senha" se precisar.');
    else await app.get(AuthService).enviarLink(usuario, 'PRIMEIRO_ACESSO');
  } finally {
    await app.close();
  }
}

semear().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
