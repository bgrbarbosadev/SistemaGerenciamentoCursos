import { BadRequestException, Injectable } from '@nestjs/common';
import { paraData } from '../../commons/validadores/datas';
import { percentual } from '../presenca/regras';
import type { Indicadores } from './painel.entity';
import { PainelRepository } from './painel.repository';

@Injectable()
export class PainelService {
  constructor(private readonly repository: PainelRepository) {}

  async indicadores(de?: string, ate?: string): Promise<Indicadores> {
    if (de && ate && de > ate) throw new BadRequestException('A data inicial é posterior à final');
    const periodo = de || ate ? { ...(de && { gte: paraData(de) }), ...(ate && { lte: paraData(ate) }) } : undefined;
    const cursos = await this.repository.cursos(periodo);
    const alunos = new Set<string>();
    let turmas = 0;
    let aulas = 0;
    let presencas = 0;
    let possiveis = 0;

    const porCurso = cursos.map((curso) => {
      const doCurso = new Set<string>();
      let presentes = 0;
      let total = 0;
      for (const turma of curso.turmas) {
        if (periodo || turma.situacao === 'ABERTA') turmas++;
        aulas += turma._count.aulas;
        for (const matricula of turma.matriculas) {
          if (periodo || (turma.situacao === 'ABERTA' && matricula.situacao === 'CURSANDO')) {
            doCurso.add(matricula.pessoaId);
            alunos.add(matricula.pessoaId);
          }
          presentes += matricula._count.presencas;
          total += turma._count.aulas;
        }
      }
      presencas += presentes;
      possiveis += total;
      return {
        id: curso.id,
        nome: curso.nome,
        matriculados: doCurso.size,
        frequencia: total ? percentual(presentes, total) : null,
        frequenciaMinima: curso.frequenciaMinima,
      };
    });

    return {
      cursos: cursos.length,
      turmas,
      aulas,
      // Quem cursa mais de um curso conta uma vez só.
      alunosMatriculados: alunos.size,
      frequenciaMedia: possiveis ? percentual(presencas, possiveis) : null,
      porCurso,
    };
  }
}
