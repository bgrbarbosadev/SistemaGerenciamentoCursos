import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { FinalidadeToken } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { EmailService } from '../commons/email/email.service';
import type { Env } from '../config/env';
import { conferirSenha, gerarHashSenha } from './senha';
import type { Perfil, UsuarioAutenticado } from './usuario.entity';
import { UsuarioComPessoa, UsuarioRepository } from './usuario.repository';

const HORA = 60 * 60 * 1000;
const VALIDADE: Record<FinalidadeToken, number> = { PRIMEIRO_ACESSO: 72 * HORA, RECUPERACAO: HORA };

// Hash que não corresponde a nenhuma senha: iguala o tempo de resposta quando o e-mail não existe.
const HASH_FICTICIO = `${Buffer.alloc(16).toString('base64')}:${Buffer.alloc(64).toString('base64')}`;

const INSTALACAO = [
  'Para ter o sistema na tela do celular:',
  '- Android (Chrome): menu de três pontos > "Adicionar à tela inicial".',
  '- iPhone (Safari): botão Compartilhar > "Adicionar à Tela de Início".',
].join('\n');

const hashCodigo = (codigo: string) => createHash('sha256').update(codigo).digest('hex');
const normalizarEmail = (email: string) => email.trim().toLowerCase();

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly jwt: JwtService,
    private readonly email: EmailService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async entrar(email: string, senha: string) {
    const usuario = await this.usuarios.porEmail(normalizarEmail(email));
    const confere = await conferirSenha(senha, usuario?.senhaHash ?? HASH_FICTICIO);
    if (!usuario || !confere || !usuario.pessoa.ativo) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }
    return this.abrirSessao(usuario);
  }

  /** Troca a senha provisória e devolve uma sessão nova, pois as anteriores deixam de valer. */
  async trocarSenhaProvisoria(id: string, senha: string) {
    const usuario = await this.usuarios.porId(id);
    if (!usuario?.trocarSenha) throw new BadRequestException('Não há troca de senha pendente');
    if (await conferirSenha(senha, usuario.senhaHash ?? HASH_FICTICIO)) {
      throw new BadRequestException('A nova senha precisa ser diferente da atual');
    }
    return this.abrirSessao(await this.usuarios.trocarSenha(id, await gerarHashSenha(senha)));
  }

  private async abrirSessao(usuario: UsuarioComPessoa) {
    const sessao = await this.jwt.signAsync({ sub: usuario.id, v: usuario.versaoSessao });
    return { sessao, usuario: this.apresentar(usuario) };
  }

  async validarSessao(sessao: string): Promise<UsuarioAutenticado> {
    let dados: { sub: string; v: number };
    try {
      dados = await this.jwt.verifyAsync(sessao);
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada');
    }
    const usuario = await this.usuarios.porId(dados.sub);
    if (!usuario || !usuario.pessoa.ativo || usuario.versaoSessao !== dados.v) {
      throw new UnauthorizedException('Sessão inválida ou expirada');
    }
    return this.apresentar(usuario);
  }

  /** Não revela se o e-mail existe. O envio não é aguardado para não denunciar isso pelo tempo. */
  async solicitarRecuperacao(email: string): Promise<void> {
    const usuario = await this.usuarios.porEmail(normalizarEmail(email));
    if (!usuario?.pessoa.ativo) return;
    const finalidade = usuario.senhaHash ? 'RECUPERACAO' : 'PRIMEIRO_ACESSO';
    void this.enviarLink(usuario, finalidade).catch((erro) =>
      this.logger.error('Falha ao enviar link de acesso', erro instanceof Error ? erro.stack : String(erro)),
    );
  }

  /** Aviso com a forma de acesso: link de primeiro acesso para quem ainda não tem senha. */
  async avisarComAcesso(email: string, assunto: string, introducao: string): Promise<void> {
    const usuario = await this.usuarios.porEmail(email);
    if (!usuario) throw new Error('Cadastro sem login');
    if (!usuario.senhaHash) return this.enviarLink(usuario, 'PRIMEIRO_ACESSO', { assunto, introducao });
    const endereco = this.config.get('APP_URL', { infer: true });
    await this.email.enviar({
      para: usuario.email,
      assunto,
      texto: `Olá, ${usuario.pessoa.nomeCompleto}.\n\n${introducao}\n\nAcesse com seu e-mail e senha: ${endereco}\n\n${INSTALACAO}\n`,
    });
  }

  async enviarLink(
    usuario: UsuarioComPessoa,
    finalidade: FinalidadeToken,
    aviso?: { assunto: string; introducao: string },
  ): Promise<void> {
    const codigo = randomBytes(32).toString('base64url');
    await this.usuarios.substituirToken(
      usuario.id,
      hashCodigo(codigo),
      finalidade,
      new Date(Date.now() + VALIDADE[finalidade]),
    );
    // O código vai depois de "#" para não aparecer em registros de servidor.
    const link = `${this.config.get('APP_URL', { infer: true })}/definir-senha#${codigo}`;
    const horas = VALIDADE[finalidade] / HORA;
    await this.email.enviar({
      para: usuario.email,
      assunto: aviso?.assunto ?? (finalidade === 'PRIMEIRO_ACESSO' ? 'Seu primeiro acesso' : 'Recuperação de acesso'),
      texto: [
        `Olá, ${usuario.pessoa.nomeCompleto}.`,
        aviso?.introducao,
        `Defina sua senha pelo link abaixo. Ele vale uma única vez, por ${horas} hora(s).`,
        link,
        finalidade === 'PRIMEIRO_ACESSO' ? INSTALACAO : undefined,
      ].filter(Boolean).join('\n\n'),
    });
  }

  async definirSenha(codigo: string, senha: string): Promise<void> {
    const trocou = await this.usuarios.definirSenhaComToken(hashCodigo(codigo), await gerarHashSenha(senha));
    if (!trocou) throw new BadRequestException('Link inválido, expirado ou já utilizado');
  }

  private apresentar(usuario: UsuarioComPessoa): UsuarioAutenticado {
    const perfis: Perfil[] = [];
    if (usuario.ehSecretaria) perfis.push('SECRETARIA');
    if (usuario.pessoa.ehProfessor) perfis.push('PROFESSOR');
    if (usuario.pessoa.ehAluno) perfis.push('ALUNO');
    return {
      id: usuario.id,
      pessoaId: usuario.pessoaId,
      nome: usuario.pessoa.nomeCompleto,
      email: usuario.email,
      perfis,
      trocarSenha: usuario.trocarSenha,
    };
  }
}
