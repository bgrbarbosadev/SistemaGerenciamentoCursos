import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './commons/database/prisma.service';
import { maiusculas } from './commons/validadores/texto';
import { AlunoService } from './modules/aluno/aluno.service';
import { CursoService } from './modules/curso/curso.service';
import { MatriculaService } from './modules/matricula/matricula.service';
import { PresencaService } from './modules/presenca/presenca.service';
import { TurmaService } from './modules/turma/turma.service';
import type { UsuarioAutenticado } from './security/usuario.entity';

/**
 * Turma FICTÍCIA de Iniciação Ministerial (agosto a outubro de 2026, uma aula por quinta-feira),
 * já ENCERRADA na última quinta, com aprovados e dois reprovados por frequência, para simular os certificados.
 * Execute depois de `npm run db:seed:demo`, que cria os professores. Pode ser repetido.
 */

const CURSO = {
  nome: 'Iniciação Ministerial',
  frequenciaMinima: 75,
  descricao: 'Primeiros passos para servir nos ministérios da igreja.',
};

/** Alunos que só existem nesta turma. `faltas` são as aulas perdidas, das 13. */
const ALUNOS = [
  { nome: 'Adriana Nogueira Prado', faltas: [] },
  { nome: 'Cláudio Ferraz Teles', faltas: [4] },
  { nome: 'Débora Lima Sanches', faltas: [] },
  { nome: 'Fábio Antunes Rocha', faltas: [2, 7, 11] },
  { nome: 'Helena Duarte Siqueira', faltas: [9] },
  { nome: 'Igor Matias Fontoura', faltas: [1, 3, 5, 8, 10] }, // reprovado por frequência
  { nome: 'Juliana Peixoto Amaral', faltas: [6] },
  { nome: 'Leandro Vidal Moreira', faltas: [] },
  { nome: 'Marta Regina Coutinho', faltas: [3, 12] },
  { nome: 'Otávio Brandão Leal', faltas: [0, 2, 4, 6, 8, 10, 12] }, // reprovado por frequência
  { nome: 'Priscila Andrade Nunes', faltas: [5] },
  { nome: 'Renato Sales Guimarães', faltas: [7, 9] },
];

const ANO = 2026;
const SEMESTRE = 2;
const QUINTA = 4;

/** Quintas-feiras de agosto a outubro; a última é o encerramento do curso. */
function quintasFeiras(): string[] {
  const dias: string[] = [];
  for (const dia = new Date(Date.UTC(ANO, 7, 1)); dia <= new Date(Date.UTC(ANO, 9, 31)); dia.setUTCDate(dia.getUTCDate() + 1)) {
    if (dia.getUTCDay() === QUINTA) dias.push(dia.toISOString().slice(0, 10));
  }
  return dias;
}

const emailDe = (nome: string) =>
  `${nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, '.')}@exemplo.test`;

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
    const professor = await prisma.pessoa.findFirst({
      where: { ativo: true, ehProfessor: true, email: { endsWith: '@exemplo.test' } },
      orderBy: { email: 'asc' },
    });
    if (!professor) throw new Error('Falta um professor fictício: execute antes npm run db:seed:demo');

    const cursos = app.get(CursoService);
    const turmas = app.get(TurmaService);
    const alunos = app.get(AlunoService);
    const matriculas = app.get(MatriculaService);
    const presencas = app.get(PresencaService);
    const criados = { cursos: 0, turmas: 0, alunos: 0, matriculas: 0, aulas: 0 };

    let curso = (await cursos.listar()).find((c) => maiusculas(c.nome) === maiusculas(CURSO.nome));
    if (!curso) {
      curso = await cursos.salvar(null, { ...CURSO, ativo: true, preRequisitoIds: [] }, autor);
      criados.cursos++;
    }
    let turma = (await turmas.listar()).find((t) => t.cursoId === curso.id && t.ano === ANO && t.semestre === SEMESTRE);
    if (!turma) {
      turma = await turmas.salvar(null, { cursoId: curso.id, professorId: professor.id, semestre: SEMESTRE, ano: ANO }, autor);
      criados.turmas++;
    }
    if (turma.situacao !== 'ABERTA') {
      console.log('A turma já está encerrada; nada foi alterado.');
      return;
    }

    const dias = quintasFeiras();
    // Chamadas já lançadas (por exemplo, em turma reaberta pela tela) são mantidas como estão.
    if (!(await prisma.aula.count({ where: { turmaId: turma.id } }))) {
      const faltasPorMatricula = new Map<string, number[]>();
      for (const [i, { nome, faltas }] of ALUNOS.entries()) {
        const numero = String(i + 1).padStart(2, '0');
        const email = emailDe(nome);
        let pessoaId = (await prisma.pessoa.findUnique({ where: { email } }))?.id;
        if (!pessoaId) {
          pessoaId = (await alunos.cadastrar({
            nomeCompleto: nome, email, telefone: `(24) 90000-10${numero}`, telefoneWhatsapp: true,
            logradouro: 'Rua das Palmeiras', numero: String(200 + i), bairro: 'Centro', cidade: 'Cidade Exemplo', uf: 'RJ',
            cep: `00000-1${numero}`, dataNascimento: `${1978 + i * 2}-0${(i % 9) + 1}-12`,
          }, autor)).id;
          criados.alunos++;
        }
        let matriculaId = (await prisma.matricula.findUnique({ where: { turmaId_pessoaId: { turmaId: turma.id, pessoaId } } }))?.id;
        if (!matriculaId) {
          matriculaId = (await matriculas.matricular({ turmaId: turma.id, pessoaId }, autor, false)).id; // sem e-mail
          criados.matriculas++;
        }
        faltasPorMatricula.set(matriculaId, faltas);
      }

      for (const [semana, dia] of dias.entries()) {
        const presentes = [...faltasPorMatricula].filter(([, faltas]) => !faltas.includes(semana)).map(([id]) => id);
        await presencas.registrar(turma.id, dia, presentes, autor);
        criados.aulas++;
      }
    }
    const { concluintes } = await presencas.encerrar(turma.id, dias.at(-1)!, autor);

    console.log(`Quintas-feiras: ${dias.length} (de ${dias[0]} a ${dias.at(-1)})`);
    console.log('Dados fictícios criados:', criados);
    console.log(`Turma encerrada em ${dias.at(-1)} com ${concluintes} aprovado(s).`);
  } finally {
    await app.close();
  }
}

semear().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
