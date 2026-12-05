import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../../commons/email/email.service';
import { maiusculas } from '../../commons/validadores/texto';
import type { Env } from '../../config/env';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { AcessoTurmaService } from '../matricula/acesso-turma.service';
import { MatriculaService } from '../matricula/matricula.service';
import { nomeDaTurma, Turma } from '../turma/turma.entity';
import type { SalvarRecadoDto } from './dtos/salvar-recado.dto';
import type { Recado } from './recado.entity';
import { RecadoRepository } from './recado.repository';

@Injectable()
export class RecadoService {
  private readonly logger = new Logger(RecadoService.name);
  /** Evita que dois cliques em "reenviar" mandem o mesmo e-mail duas vezes. */
  private readonly enviando = new Set<string>();

  constructor(
    private readonly repository: RecadoRepository,
    private readonly acesso: AcessoTurmaService,
    private readonly matriculas: MatriculaService,
    private readonly email: EmailService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async daTurma(turmaId: string, usuario: UsuarioAutenticado) {
    const { gestor } = await this.acesso.consultar(turmaId, usuario);
    return { gestor, recados: await this.repository.das([turmaId]) };
  }

  /** Últimos recados das turmas em que o usuário estuda. */
  async meus(usuario: UsuarioAutenticado) {
    const { cursando } = await this.acesso.minhasTurmas(usuario);
    const nomes = new Map(cursando.map((t) => [t.id, t.cursoNome]));
    return (await this.repository.das([...nomes.keys()], 5)).map((r) => ({ recado: r, cursoNome: nomes.get(r.turmaId)! }));
  }

  async publicar(turmaId: string, dto: SalvarRecadoDto, usuario: UsuarioAutenticado): Promise<Recado> {
    const turma = await this.acesso.administrar(turmaId, usuario);
    const destinatarios = dto.enviarEmail
      ? (await this.matriculas.daTurma(turmaId)).filter((m) => m.situacao !== 'DESISTENTE').map((m) => m.id)
      : [];
    const recado = await this.repository.criar(turmaId, maiusculas(dto.titulo), maiusculas(dto.mensagem), destinatarios, usuario.id);
    return this.despachar(recado, turma);
  }

  async reenviar(id: string, usuario: UsuarioAutenticado): Promise<Recado> {
    const recado = await this.buscar(id);
    const turma = await this.acesso.administrar(recado.turmaId, usuario);
    return this.despachar(recado, turma);
  }

  async excluir(id: string, usuario: UsuarioAutenticado): Promise<void> {
    const recado = await this.buscar(id);
    await this.acesso.administrar(recado.turmaId, usuario);
    await this.repository.excluir(id, usuario.id);
  }

  private async buscar(id: string): Promise<Recado> {
    const recado = await this.repository.porId(id);
    if (!recado) throw new NotFoundException('Recado não encontrado');
    return recado;
  }

  /** Envia o que ainda não saiu, um a um. Uma falha não interrompe os demais. */
  private async despachar(recado: Recado, turma: Turma): Promise<Recado> {
    if (this.enviando.has(recado.id)) return recado;
    this.enviando.add(recado.id);
    try {
      const alunos = new Map((await this.matriculas.daTurma(turma.id)).map((m) => [m.id, m]));
      for (const envio of recado.envios.filter((e) => e.situacao !== 'ENVIADO')) {
        const aluno = alunos.get(envio.matriculaId);
        if (!aluno || aluno.situacao === 'DESISTENTE') continue;
        let situacao: 'ENVIADO' | 'FALHOU' = 'ENVIADO';
        try {
          await this.email.enviar({
            para: aluno.alunoEmail,
            assunto: `${turma.cursoNome}: ${recado.titulo}`,
            texto: `Olá, ${aluno.alunoNome}.\n\n${recado.mensagem}\n\n${recado.autorNome}\n${turma.cursoNome}, ${nomeDaTurma(turma)}\n${this.config.get('APP_URL', { infer: true })}\n`,
          });
        } catch (erro) {
          situacao = 'FALHOU';
          this.logger.error('Falha ao enviar recado', erro instanceof Error ? erro.stack : String(erro));
        }
        await this.repository.marcarEnvio(recado.id, envio.matriculaId, situacao);
      }
    } finally {
      this.enviando.delete(recado.id);
    }
    return this.buscar(recado.id);
  }
}
