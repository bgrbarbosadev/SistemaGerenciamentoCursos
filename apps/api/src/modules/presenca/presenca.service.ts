import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { paraData, paraTexto } from '../../commons/validadores/datas';
import type { UsuarioAutenticado } from '../../security/usuario.entity';
import { CursoService } from '../curso/curso.service';
import { AcessoTurmaService } from '../matricula/acesso-turma.service';
import { MatriculaService } from '../matricula/matricula.service';
import type { Turma } from '../turma/turma.entity';
import type { Aula, Frequencia } from './presenca.entity';
import { PresencaRepository } from './presenca.repository';
import { atingiuFrequencia, hoje, percentual } from './regras';

const ehSecretaria = (usuario: UsuarioAutenticado) => usuario.perfis.includes('SECRETARIA');

/** Quem alcança a frequência mínima, entre os que não cancelaram a matrícula. */
const aprovados = (frequencias: Frequencia[]) =>
  frequencias.filter((f) => f.situacao !== 'DESISTENTE' && f.atingiuMinimo).map((f) => f.matriculaId);

@Injectable()
export class PresencaService {
  constructor(
    private readonly repository: PresencaRepository,
    private readonly acesso: AcessoTurmaService,
    private readonly matriculas: MatriculaService,
    private readonly cursos: CursoService,
  ) {}

  /** Lista completa: somente o professor da turma e a secretaria (RA03 e RA04). */
  async daTurma(turmaId: string, usuario: UsuarioAutenticado) {
    const turma = await this.acesso.administrar(turmaId, usuario);
    const { aulas, frequencias, frequenciaMinima } = await this.apurar(turma);
    return {
      frequenciaMinima,
      editavel: turma.situacao === 'ABERTA' || ehSecretaria(usuario),
      /** Preenchida na turma encerrada: limita a data das aulas e avisa a tela. */
      dataConclusao: paraTexto(turma.dataConclusao),
      aulas: aulas.map((a) => ({ data: paraTexto(a.data)!, presentes: a.presentes })),
      alunos: frequencias,
    };
  }

  /** Apenas os dados do próprio aluno (RA05). */
  async minha(turmaId: string, usuario: UsuarioAutenticado) {
    const { turma } = await this.acesso.consultar(turmaId, usuario);
    const { aulas, frequencias, frequenciaMinima } = await this.apurar(turma);
    const minha = frequencias.find((f) => f.pessoaId === usuario.pessoaId);
    if (!minha) throw new NotFoundException('Você não está matriculado nesta turma');
    return {
      ...minha,
      frequenciaMinima,
      certificadoDisponivel: turma.situacao === 'ENCERRADA' && minha.situacao === 'CONCLUIDO',
      aulas: aulas.map((a) => ({ data: paraTexto(a.data)!, presente: a.presentes.includes(minha.matriculaId) })),
    };
  }

  async registrar(turmaId: string, data: string, presentes: string[], usuario: UsuarioAutenticado) {
    const turma = await this.turmaEditavel(turmaId, usuario);
    const dia = this.validarData(data);
    if (turma.dataConclusao && dia > turma.dataConclusao) {
      throw new BadRequestException(`A turma foi concluída em ${paraTexto(turma.dataConclusao)!.split('-').reverse().join('/')}: a aula não pode ser posterior.`);
    }
    const chamados = (await this.matriculas.daTurma(turma.id)).filter((m) => m.situacao !== 'DESISTENTE').map((m) => m.id);
    if (!chamados.length) throw new BadRequestException('A turma não tem alunos matriculados');
    if (presentes.some((id) => !chamados.includes(id))) {
      throw new BadRequestException('A lista tem alguém que não está cursando esta turma. Atualize a página.');
    }
    await this.repository.salvar(turma.id, dia, chamados, new Set(presentes), usuario.id);
    await this.reapurar(turma, usuario);
    return this.daTurma(turmaId, usuario);
  }

  async excluirAula(turmaId: string, data: string, usuario: UsuarioAutenticado) {
    const turma = await this.turmaEditavel(turmaId, usuario);
    const dia = this.validarData(data);
    if (turma.situacao === 'ENCERRADA' && (await this.repository.aulas(turma.id)).length === 1) {
      throw new BadRequestException('Esta é a única aula da turma encerrada. Reabra a turma para excluí-la.');
    }
    if (!(await this.repository.excluir(turma.id, dia, usuario.id))) {
      throw new NotFoundException('Não há aula nesta data');
    }
    await this.reapurar(turma, usuario);
  }

  /** Encerrar define quem concluiu e, com isso, libera os certificados (RF21). */
  async encerrar(turmaId: string, dataConclusao: string, usuario: UsuarioAutenticado) {
    const turma = await this.turmaAberta(turmaId, usuario);
    const { aulas, frequencias } = await this.apurar(turma);
    if (!aulas.length) throw new BadRequestException('Registre a presença de ao menos uma aula antes de encerrar');
    const data = this.validarData(dataConclusao);
    if (data < aulas.at(-1)!.data) throw new BadRequestException('A conclusão não pode ser anterior à última aula');
    const concluintes = aprovados(frequencias);
    await this.repository.encerrar(turma.id, data, concluintes, usuario.id);
    return { concluintes: concluintes.length };
  }

  async reabrir(turmaId: string, usuario: UsuarioAutenticado): Promise<void> {
    const turma = await this.acesso.administrar(turmaId, usuario);
    if (turma.situacao !== 'ENCERRADA') throw new BadRequestException('A turma já está aberta');
    await this.repository.reabrir(turma.id, usuario.id);
  }

  /** Lista alterada depois do encerramento: quem concluiu (e tem certificado) é definido de novo. */
  private async reapurar(turma: Turma, usuario: UsuarioAutenticado): Promise<void> {
    if (turma.situacao !== 'ENCERRADA') return;
    const { frequencias } = await this.apurar(turma);
    await this.repository.reclassificar(turma.id, aprovados(frequencias), usuario.id);
  }

  private async apurar(turma: Turma): Promise<{ aulas: Aula[]; frequencias: Frequencia[]; frequenciaMinima: number }> {
    const [aulas, matriculas, { frequenciaMinima }] = await Promise.all([
      this.repository.aulas(turma.id),
      this.matriculas.daTurma(turma.id),
      this.cursos.buscar(turma.cursoId),
    ]);
    const frequencias = matriculas.map((m) => {
      const presencas = aulas.filter((a) => a.presentes.includes(m.id)).length;
      return {
        matriculaId: m.id,
        pessoaId: m.pessoaId,
        nome: m.alunoNome,
        situacao: m.situacao,
        presencas,
        percentual: percentual(presencas, aulas.length),
        atingiuMinimo: atingiuFrequencia(presencas, aulas.length, frequenciaMinima),
      };
    });
    return { aulas, frequencias, frequenciaMinima };
  }

  private async turmaAberta(turmaId: string, usuario: UsuarioAutenticado): Promise<Turma> {
    const turma = await this.acesso.administrar(turmaId, usuario);
    if (turma.situacao !== 'ABERTA') throw new BadRequestException('A turma está encerrada');
    return turma;
  }

  /** Turma encerrada só pode ter as listas corrigidas pela secretaria. */
  private async turmaEditavel(turmaId: string, usuario: UsuarioAutenticado): Promise<Turma> {
    const turma = await this.acesso.administrar(turmaId, usuario);
    if (turma.situacao !== 'ABERTA' && !ehSecretaria(usuario)) throw new BadRequestException('A turma está encerrada');
    return turma;
  }

  private validarData(texto: string): Date {
    const data = /^\d{4}-\d{2}-\d{2}$/.test(texto) ? paraData(texto) : null;
    if (!data || Number.isNaN(data.getTime()) || paraTexto(data) !== texto) throw new BadRequestException('Data inválida');
    if (texto > hoje()) throw new BadRequestException('A data não pode estar no futuro');
    return data;
  }
}
