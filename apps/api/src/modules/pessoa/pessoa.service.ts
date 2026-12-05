import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ehMenor, paraData } from '../../commons/validadores/datas';
import { formatarTelefone } from '../../commons/validadores/telefone';
import { maiusculas, maiusculasOuNulo } from '../../commons/validadores/texto';
import { AuthService } from '../../security/auth.service';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { UsuarioRepository } from '../../security/usuario.repository';
import type { SalvarPessoaDto } from './dtos/salvar-pessoa.dto';
import type { Papel, Pessoa } from './pessoa.entity';
import { DadosPessoa, PessoaRepository } from './pessoa.repository';

const MARCA: Record<Papel, 'ehAluno' | 'ehProfessor'> = { aluno: 'ehAluno', professor: 'ehProfessor' };

@Injectable()
export class PessoaService {
  constructor(
    private readonly repository: PessoaRepository,
    private readonly usuarios: UsuarioRepository,
    private readonly auth: AuthService,
  ) {}

  listar(papel: Papel): Promise<Pessoa[]> {
    return this.repository.listar({ [MARCA[papel]]: true });
  }

  async buscar(id: string, papel?: Papel): Promise<Pessoa> {
    const pessoa = await this.repository.porId(id);
    if (!pessoa || (papel && !pessoa[MARCA[papel]])) throw new NotFoundException('Cadastro não encontrado');
    return pessoa;
  }

  async cadastrar(papel: Papel, dto: SalvarPessoaDto, autor: UsuarioAutenticado): Promise<Pessoa> {
    const existente = await this.repository.porEmail(dto.email);
    if (!existente) {
      return this.repository.criar({ ...this.montar(papel, dto), [MARCA[papel]]: true }, autor.id);
    }
    if (existente[MARCA[papel]]) throw new ConflictException(`Já existe um ${papel} com este e-mail`);
    if (!dto.vincularExistente) {
      throw new ConflictException({
        message: `Este e-mail já pertence a ${existente.nomeCompleto}. Deseja usar o mesmo cadastro também como ${papel}?`,
        codigo: 'CADASTRO_EXISTENTE',
      });
    }
    const dados = { ...this.montar(papel, dto, existente), [MARCA[papel]]: true };
    return this.repository.atualizar(existente.id, dados, autor.id, 'VINCULAR');
  }

  async alterar(papel: Papel, id: string, dto: SalvarPessoaDto, autor: UsuarioAutenticado): Promise<Pessoa> {
    const atual = await this.buscar(id, papel);
    const outro = await this.repository.porEmail(dto.email);
    if (outro && outro.id !== id) throw new ConflictException('Este e-mail já está em uso');
    return this.repository.atualizar(id, this.montar(papel, dto, atual), autor.id);
  }

  async alterarSituacao(papel: Papel, id: string, ativo: boolean, autor: UsuarioAutenticado): Promise<Pessoa> {
    const pessoa = await this.buscar(id, papel);
    if (!ativo && id === autor.pessoaId) throw new BadRequestException('Você não pode inativar o próprio cadastro');
    if (!ativo && pessoa.ehProfessor && (await this.repository.contarTurmasAbertas(id))) {
      throw new BadRequestException('Há turmas abertas com este professor. Troque o professor delas antes de inativar.');
    }
    return this.repository.atualizar(id, { ativo }, autor.id, ativo ? 'ATIVAR' : 'INATIVAR');
  }

  /**
   * Exclui sem apagar histórico: quem tem matrícula (aluno) ou turma (professor) só pode ser inativado.
   * Se o cadastro também tem outro papel, ou é da secretaria, sai apenas deste papel.
   */
  async excluir(papel: Papel, id: string, autor: UsuarioAutenticado): Promise<{ cadastroApagado: boolean }> {
    const pessoa = await this.buscar(id, papel);
    if (id === autor.pessoaId) throw new BadRequestException('Você não pode excluir o próprio cadastro');
    const vinculos = await this.repository.vinculos(id);
    if (papel === 'aluno' && vinculos.matriculas) {
      throw new ConflictException('Este aluno tem matrículas e não pode ser excluído. Abra "Editar" e inative o cadastro.');
    }
    if (papel === 'professor' && vinculos.turmas) {
      throw new ConflictException('Este professor tem turmas e não pode ser excluído. Troque o professor delas ou inative o cadastro.');
    }
    const outroPapel = papel === 'aluno' ? pessoa.ehProfessor : pessoa.ehAluno;
    if (outroPapel || vinculos.secretaria) {
      await this.repository.atualizar(id, { [MARCA[papel]]: false }, autor.id, 'REMOVER_PAPEL');
      return { cadastroApagado: false };
    }
    if (vinculos.matriculas || vinculos.turmas || vinculos.atividades) {
      throw new ConflictException('Este cadastro tem histórico no sistema e não pode ser excluído. Abra "Editar" e inative o cadastro.');
    }
    await this.repository.excluir(id, autor.id);
    return { cadastroApagado: true };
  }

  async enviarLinkAcesso(id: string): Promise<void> {
    const pessoa = await this.buscar(id);
    if (!pessoa.ativo) throw new BadRequestException('O cadastro está inativo');
    const usuario = await this.usuarios.porEmail(pessoa.email);
    if (!usuario) throw new NotFoundException('Este cadastro não tem login');
    await this.auth.enviarLink(usuario, usuario.senhaHash ? 'RECUPERACAO' : 'PRIMEIRO_ACESSO');
  }

  private montar(papel: Papel, dto: SalvarPessoaDto, atual?: Pessoa): DadosPessoa {
    const nascimento = dto.dataNascimento ? paraData(dto.dataNascimento) : null;
    if (!nascimento && (papel === 'aluno' || atual?.ehAluno)) {
      throw new BadRequestException('Informe a data de nascimento');
    }
    if (nascimento && nascimento > new Date()) throw new BadRequestException('Data de nascimento no futuro');
    const menor = !!nascimento && ehMenor(nascimento);
    if (menor && !(dto.responsavelNome && dto.responsavelContato && dto.consentimento)) {
      throw new BadRequestException('Para menores de 18 anos, informe o nome e o contato do responsável e registre o consentimento');
    }
    return {
      nomeCompleto: maiusculas(dto.nomeCompleto),
      email: dto.email,
      telefone: formatarTelefone(dto.telefone),
      telefoneWhatsapp: dto.telefoneWhatsapp,
      logradouro: maiusculas(dto.logradouro),
      numero: maiusculas(dto.numero),
      complemento: maiusculasOuNulo(dto.complemento),
      bairro: maiusculas(dto.bairro),
      cidade: maiusculas(dto.cidade),
      uf: maiusculas(dto.uf),
      cep: dto.cep,
      ministerio: maiusculasOuNulo(dto.ministerio),
      dataNascimento: nascimento,
      responsavelNome: menor ? maiusculas(dto.responsavelNome!) : null,
      responsavelContato: menor ? maiusculas(dto.responsavelContato!) : null,
      // Preserva a data do consentimento já registrado.
      consentimentoEm: menor ? (atual?.consentimentoEm ?? new Date()) : null,
    };
  }
}
