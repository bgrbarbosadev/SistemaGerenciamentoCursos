import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { BackupRepository } from './backup.repository';
import type { BackupsRespostaDto } from './dtos/backup-resposta.dto';
import type { RestaurarBackupDto } from './dtos/restaurar-backup.dto';
import { BackupAberto, BackupInvalido, RestauracaoRepository } from './restauracao.repository';

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);
  private emAndamento = false;

  constructor(
    private readonly repository: BackupRepository,
    private readonly restauracao: RestauracaoRepository,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async listar(): Promise<BackupsRespostaDto> {
    return { senhaConfigurada: !!this.senhaDoServidor(), arquivos: await this.repository.listar() };
  }

  async criar(informada: string | undefined, usuario: UsuarioAutenticado): Promise<{ nome: string }> {
    // A senha do servidor prevalece, para todos os backups abrirem com a mesma.
    const senha = this.senhaDoServidor() ?? informada;
    if (!senha) throw new BadRequestException('Informe a senha do backup, com ao menos 12 caracteres');
    if (this.emAndamento) throw new ConflictException('Já há um backup em andamento. Aguarde.');
    this.emAndamento = true;
    try {
      const nome = await this.repository.criar(senha);
      await this.repository.registrar('CRIAR', nome, usuario.id);
      return { nome };
    } catch (erro) {
      this.logger.error('Falha no backup', erro instanceof Error ? erro.stack : String(erro));
      throw new InternalServerErrorException('Não foi possível criar o backup. Veja o terminal do servidor.');
    } finally {
      this.emAndamento = false;
    }
  }

  async baixar(nome: string, usuario: UsuarioAutenticado) {
    const fluxo = await this.repository.abrir(nome);
    if (!fluxo) throw new NotFoundException('Backup não encontrado');
    await this.repository.registrar('BAIXAR', nome, usuario.id);
    return fluxo;
  }

  /**
   * Substitui os dados atuais pelos do backup. Antes, abre e confere o arquivo e guarda uma cópia do estado atual,
   * com a mesma senha, para permitir voltar atrás.
   */
  async restaurar({ nome, senha: informada }: RestaurarBackupDto, enviado: string | undefined, usuario: UsuarioAutenticado) {
    const origem = enviado ?? (nome ? await this.repository.caminho(nome) : undefined);
    if (origem === null) throw new NotFoundException('Backup não encontrado');
    if (!origem) throw new BadRequestException('Escolha o arquivo do backup');
    const senha = informada || this.senhaDoServidor();
    if (!senha || senha.length < 12) throw new BadRequestException('Informe a senha com que o backup foi criado (ao menos 12 caracteres)');
    if (this.emAndamento) throw new ConflictException('Já há um backup ou uma restauração em andamento. Aguarde.');
    this.emAndamento = true;
    let aberto: BackupAberto | undefined;
    try {
      aberto = await this.restauracao.abrir(origem, senha);
      const copiaAnterior = await this.repository.criar(senha);
      await this.restauracao.aplicar(aberto);
      await this.restauracao.registrar(usuario.email, nome ?? 'arquivo enviado');
      return { copiaAnterior };
    } catch (erro) {
      if (erro instanceof BackupInvalido) throw new BadRequestException(erro.message);
      this.logger.error('Falha na restauração', erro instanceof Error ? erro.stack : String(erro));
      throw new InternalServerErrorException('Não foi possível restaurar. Veja o terminal do servidor.');
    } finally {
      await aberto?.descartar();
      this.emAndamento = false;
    }
  }

  private senhaDoServidor(): string | undefined {
    const senha = this.config.get('BACKUP_SENHA', { infer: true }) ?? '';
    return senha.length >= 12 ? senha : undefined;
  }
}
