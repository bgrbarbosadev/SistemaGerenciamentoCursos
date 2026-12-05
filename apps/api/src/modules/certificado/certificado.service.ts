import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ArmazenamentoService } from '../../commons/armazenamento/armazenamento.service';
import { EmailService } from '../../commons/email/email.service';
import { paraTexto } from '../../commons/validadores/datas';
import type { Env } from '../../config/env';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { nomeDaTurma } from '../turma/turma.entity';
import { carregarAssinaturas } from './certificado.assinaturas';
import { gerarCertificado } from './certificado.pdf';
import { CertificadoRepository, MatriculaConcluida } from './certificado.repository';
import type { CertificadoRespostaDto } from './dtos/certificado-resposta.dto';
import type { EnvioCertificadoDto } from './dtos/envio-certificado.dto';

const montar = ({ id, pessoa, turma }: MatriculaConcluida): CertificadoRespostaDto => ({
  matriculaId: id,
  nomeAluno: pessoa.nomeCompleto,
  nomeCurso: turma.curso.nome,
  turma: nomeDaTurma(turma),
  dataConclusao: paraTexto(turma.dataConclusao)!.split('-').reverse().join('/'),
});

@Injectable()
export class CertificadoService {
  private readonly logger = new Logger(CertificadoService.name);

  constructor(
    private readonly repository: CertificadoRepository,
    private readonly email: EmailService,
    private readonly config: ConfigService<Env, true>,
    private readonly armazenamento: ArmazenamentoService,
  ) {}

  /** Envia o PDF em anexo: a um aluno ou a todos os aprovados da turma. */
  async enviar(filtro: { id: string } | { turmaId: string }): Promise<EnvioCertificadoDto> {
    const liberados = await this.repository.liberados(filtro);
    if (!liberados.length) throw new NotFoundException('Certificado não disponível');
    const falhas: string[] = [];
    for (const matricula of liberados) {
      const dados = montar(matricula);
      try {
        await this.email.enviar({
          para: matricula.pessoa.email,
          assunto: `Certificado: ${dados.nomeCurso}`,
          texto: `Olá, ${dados.nomeAluno}.\n\nParabéns pela conclusão do curso ${dados.nomeCurso} (${dados.turma}), em ${dados.dataConclusao}. Seu certificado segue em anexo.`,
          anexos: [{ nome: `Certificado - ${dados.nomeAluno}.pdf`, conteudo: Buffer.from(await this.gerar(dados)) }],
        });
      } catch (erro) {
        this.logger.error('Falha ao enviar certificado', erro instanceof Error ? erro.stack : String(erro));
        falhas.push(dados.nomeAluno);
      }
    }
    return { enviados: liberados.length - falhas.length, falhas };
  }

  async meus(usuario: UsuarioAutenticado) {
    return (await this.repository.liberados({ pessoaId: usuario.pessoaId })).map(montar);
  }

  async daTurma(turmaId: string) {
    return (await this.repository.liberados({ turmaId })).map(montar);
  }

  /** A secretaria gera qualquer certificado; o aluno, apenas os próprios. */
  async pdf(matriculaId: string, usuario: UsuarioAutenticado) {
    const pessoaId = usuario.perfis.includes('SECRETARIA') ? undefined : usuario.pessoaId;
    const [matricula] = await this.repository.liberados({ id: matriculaId, ...(pessoaId && { pessoaId }) });
    if (!matricula) throw new NotFoundException('Certificado não disponível');
    const dados = montar(matricula);
    return { dados, conteudo: await this.gerar(dados) };
  }

  /** Todo certificado, baixado, impresso ou enviado, sai daqui já assinado. */
  private async gerar(dados: CertificadoRespostaDto) {
    const assinaturas = await carregarAssinaturas(
      (chave) => this.armazenamento.lerTudo(chave),
      (variavel) => this.config.get(variavel, { infer: true }),
    );
    return gerarCertificado(dados, assinaturas);
  }
}
