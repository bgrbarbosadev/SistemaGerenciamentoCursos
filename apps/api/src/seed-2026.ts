import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './commons/database/prisma.service';
import { maiusculas } from './commons/validadores/texto';
import { CursoService } from './modules/curso/curso.service';
import { MatriculaService } from './modules/matricula/matricula.service';
import { PresencaService } from './modules/presenca/presenca.service';
import { TurmaService } from './modules/turma/turma.service';
import type { UsuarioAutenticado } from './security/usuario.entity';

/**
 * Dados FICTÍCIOS do 2º semestre de 2026: uma aula por quinta-feira, de agosto ao fim de novembro.
 * Execute depois de `npm run db:seed:demo`, que cria os alunos e professores. Pode ser repetido.
 */

const CURSOS = [
  { nome: 'Intercessão', frequenciaMinima: 75, descricao: 'Vida de oração e intercessão pela igreja e pela cidade.' },
  { nome: 'Bíblia', frequenciaMinima: 75, descricao: 'Estudo do Antigo e do Novo Testamento.' },
  { nome: 'Diaconato', frequenciaMinima: 80, descricao: 'Serviço cristão e cuidado com as pessoas.' },
  { nome: 'Escola de Líderes', frequenciaMinima: 80, descricao: 'Formação de líderes para os ministérios da igreja.' },
  { nome: 'Adoração', frequenciaMinima: 70, descricao: 'Princípios bíblicos de adoração e o ministério de louvor.' },
];

/** Cursos fictícios anteriores: ficam inativos quando os novos são criados. */
const ANTERIORES = ['Fundamentos da Fé Cristã', 'Panorama Bíblico', 'Curso de Intercessão', 'Formação de Líderes de Célula', 'Ministério Infantil'];

const ANO = 2026;
const SEMESTRE = 2;
const ALUNOS_POR_TURMA = 14;
const QUINTA = 4;

function quintasFeiras(): string[] {
  const dias: string[] = [];
  for (const dia = new Date(Date.UTC(ANO, 7, 1)); dia <= new Date(Date.UTC(ANO, 10, 30)); dia.setUTCDate(dia.getUTCDate() + 1)) {
    if (dia.getUTCDay() === QUINTA) dias.push(dia.toISOString().slice(0, 10));
  }
  return dias;
}

/**
 * De quantas em quantas aulas cada aluno falta (0 = nunca falta). A mistura produz aprovados e
 * reprovados por frequência nos cinco cursos.
 */
const FALTAS = [0, 9, 7, 3, 0, 6, 12, 2, 8, 0, 5, 4, 10, 0];

async function semear() {
  if (process.env.NODE_ENV !== 'development') throw new Error('Os dados fictícios só podem ser criados em desenvolvimento');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['warn', 'error'] });
  try {
    const prisma = app.get(PrismaService);
    const secretaria = await prisma.usuario.findFirst({ where: { ehSecretaria: true }, include: { pessoa: true } });
    if (!secretaria) throw new Error('Crie antes o usuário da secretaria: npm run db:seed');
    const autor: UsuarioAutenticado = {
      id: secretaria.id, pessoaId: secretaria.pessoaId, nome: secretaria.pessoa.nomeCompleto,
      email: secretaria.email, perfis: ['SECRETARIA'], trocarSenha: false,
    };

    // Somente pessoas fictícias entram nas turmas.
    const ficticios = { ativo: true, email: { endsWith: '@exemplo.test' } };
    const professores = await prisma.pessoa.findMany({ where: { ...ficticios, ehProfessor: true }, orderBy: { email: 'asc' } });
    const alunos = await prisma.pessoa.findMany({ where: { ...ficticios, ehAluno: true, ehProfessor: false }, orderBy: { email: 'asc' } });
    if (professores.length < CURSOS.length || alunos.length < ALUNOS_POR_TURMA) {
      throw new Error('Faltam alunos ou professores fictícios: execute antes npm run db:seed:demo');
    }

    const cursos = app.get(CursoService);
    const turmas = app.get(TurmaService);
    const matriculas = app.get(MatriculaService);
    const presencas = app.get(PresencaService);
    const criados = { cursos: 0, turmas: 0, matriculas: 0, aulas: 0, cursosInativados: 0 };
    const dias = quintasFeiras();

    for (const [i, dados] of CURSOS.entries()) {
      let curso = (await cursos.listar()).find((c) => maiusculas(c.nome) === maiusculas(dados.nome));
      if (!curso) {
        curso = await cursos.salvar(null, { ...dados, ativo: true, preRequisitoIds: [] }, autor);
        criados.cursos++;
      }
      let turma = (await turmas.listar()).find((t) => t.cursoId === curso.id && t.ano === ANO && t.semestre === SEMESTRE);
      if (!turma) {
        turma = await turmas.salvar(null, { cursoId: curso.id, professorId: professores[i].id, semestre: SEMESTRE, ano: ANO }, autor);
        criados.turmas++;
      }
      // Turma encerrada ou com chamadas já lançadas fica como está.
      if (turma.situacao !== 'ABERTA' || (await prisma.aula.count({ where: { turmaId: turma.id } }))) continue;

      for (let n = 0; n < ALUNOS_POR_TURMA; n++) {
        const pessoaId = alunos[(i * 6 + n) % alunos.length].id;
        if (await prisma.matricula.findUnique({ where: { turmaId_pessoaId: { turmaId: turma.id, pessoaId } } })) continue;
        await matriculas.matricular({ turmaId: turma.id, pessoaId }, autor, false); // sem e-mail
        criados.matriculas++;
      }
      const chamada = await prisma.matricula.findMany({
        where: { turmaId: turma.id, situacao: 'CURSANDO' },
        orderBy: { pessoa: { nomeCompleto: 'asc' } },
      });
      for (const [semana, dia] of dias.entries()) {
        const presentes = chamada.filter((_, n) => {
          const cada = FALTAS[(n + i) % FALTAS.length];
          return !cada || (semana + n) % cada !== 0;
        });
        await presencas.registrar(turma.id, dia, presentes.map((m) => m.id), autor);
        criados.aulas++;
      }
    }

    // Só na primeira execução, para não desfazer o que for reativado depois.
    if (criados.cursos) {
      const antigos = ANTERIORES.map(maiusculas);
      for (const curso of await cursos.listar()) {
        if (!curso.ativo || !antigos.includes(maiusculas(curso.nome))) continue;
        const { id, nome, descricao, frequenciaMinima, preRequisitoIds } = curso;
        await cursos.salvar(id, { nome, descricao: descricao ?? undefined, frequenciaMinima, preRequisitoIds, ativo: false }, autor);
        criados.cursosInativados++;
      }
    }

    console.log(`Quintas-feiras: ${dias.length} (de ${dias[0]} a ${dias.at(-1)})`);
    console.log('Dados fictícios criados:', criados);
  } finally {
    await app.close();
  }
}

semear().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
