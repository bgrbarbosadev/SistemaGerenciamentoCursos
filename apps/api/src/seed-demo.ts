import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './commons/database/prisma.service';
import { maiusculas } from './commons/validadores/texto';
import { AlunoService } from './modules/aluno/aluno.service';
import { ConteudoService } from './modules/conteudo/conteudo.service';
import { CursoService } from './modules/curso/curso.service';
import { MatriculaService } from './modules/matricula/matricula.service';
import { SalvarPessoaDto } from './modules/pessoa/dtos/salvar-pessoa.dto';
import { PresencaService } from './modules/presenca/presenca.service';
import { hoje } from './modules/presenca/regras';
import { RecadoService } from './modules/recado/recado.service';
import { ProfessorService } from './modules/professor/professor.service';
import { TurmaService } from './modules/turma/turma.service';
import { gerarHashSenha } from './security/senha';
import type { UsuarioAutenticado } from './security/usuario.entity';

/**
 * Dados FICTÍCIOS para testar as telas no desenvolvimento.
 * Cada nova tela deve acrescentar aqui os seus registros. Pode ser executado várias vezes.
 */

const PROFESSORES = [
  'Pr. Marcos Almeida', 'Pra. Débora Nogueira', 'Pr. Elias Fontes', 'Miss. Raquel Sampaio', 'Ev. Josué Barreto',
  'Pb. Samuel Rocha', 'Diác. Priscila Moura', 'Pr. Daniel Teixeira', 'Miss. Noemi Cardoso', 'Ev. Tiago Peixoto',
];

const ALUNOS = [
  'Ana Beatriz Souza', 'Bruno Henrique Lima', 'Camila Ferreira', 'Davi Oliveira', 'Eduarda Martins',
  'Felipe Gonçalves', 'Gabriela Santos', 'Heitor Ribeiro', 'Isabela Carvalho', 'João Pedro Alves',
  'Karina Mendes', 'Lucas Araújo', 'Mariana Costa', 'Natan Pereira', 'Olívia Barbosa',
  'Paulo Vinícius Dias', 'Rafaela Monteiro', 'Rodrigo Nascimento', 'Sara Cristina Pinto', 'Thiago Moreira',
  'Vanessa Correia', 'Wesley Batista', 'Yasmin Freitas', 'André Luiz Castro', 'Bianca Rezende',
  // Os cinco últimos são menores de idade.
  'Caleb Duarte', 'Ester Vieira', 'Benjamim Lopes', 'Rebeca Campos', 'Miguel Farias',
];
const PRIMEIRO_MENOR = 25;

const MINISTERIOS = ['Louvor', 'Intercessão', 'Infantil', 'Jovens', 'Recepção', 'Ação Social', 'Mídia', undefined];
const BAIRROS = ['Centro', 'Jardim das Oliveiras', 'Vila Esperança', 'Boa Vista', 'Monte Sião'];
const RUAS = ['Rua das Palmeiras', 'Rua da Paz', 'Avenida Central', 'Rua dos Lírios', 'Travessa do Bosque'];

const CURSOS = [
  { nome: 'Fundamentos da Fé Cristã', frequenciaMinima: 75, exige: [], descricao: 'Salvação, batismo, santa ceia e os primeiros passos do discipulado.' },
  { nome: 'Panorama Bíblico', frequenciaMinima: 75, exige: [], descricao: 'Visão geral do Antigo e do Novo Testamento.' },
  { nome: 'Curso de Intercessão', frequenciaMinima: 80, exige: ['Fundamentos da Fé Cristã'], descricao: 'Vida de oração e intercessão pela igreja e pela cidade.' },
  { nome: 'Formação de Líderes de Célula', frequenciaMinima: 80, exige: ['Fundamentos da Fé Cristã'], descricao: 'Cuidado pastoral, condução de pequenos grupos e multiplicação.' },
  { nome: 'Ministério Infantil', frequenciaMinima: 70, exige: [], descricao: 'Ensino bíblico para crianças e proteção da infância.' },
];

const semAcento = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const emailDe = (nome: string) =>
  `${semAcento(nome).replace(/^(pr|pra|miss|ev|pb|diac)\. /, '').replace(/\s+/g, '.')}@exemplo.test`;

function pessoa(nome: string, i: number, nascimento: string, menor = false): SalvarPessoaDto {
  const numero = String(i + 1).padStart(2, '0');
  return {
    nomeCompleto: nome,
    email: emailDe(nome),
    telefone: `(11) 90000-00${numero}`,
    telefoneWhatsapp: i % 6 !== 0,
    logradouro: RUAS[i % RUAS.length],
    numero: String(100 + i * 7),
    bairro: BAIRROS[i % BAIRROS.length],
    cidade: 'Cidade Exemplo',
    uf: 'SP',
    cep: `00000-0${numero}`,
    ministerio: MINISTERIOS[i % MINISTERIOS.length],
    dataNascimento: nascimento,
    ...(menor && {
      responsavelNome: `Responsável por ${nome}`,
      responsavelContato: `(11) 91111-00${numero}`,
      consentimento: true,
    }),
  };
}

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

    const professores = app.get(ProfessorService);
    const alunos = app.get(AlunoService);
    const cursos = app.get(CursoService);
    const turmas = app.get(TurmaService);
    const criados = { professores: 0, alunos: 0, cursos: 0, turmas: 0, matriculas: 0, conteudos: 0, aulas: 0, recados: 0 };
    const existe = (email: string) => prisma.pessoa.findUnique({ where: { email } });

    const idsProfessores: string[] = [];
    for (const [i, nome] of PROFESSORES.entries()) {
      const dados = pessoa(nome, i + 40, `${1970 + i * 2}-0${(i % 9) + 1}-15`);
      const existente = await existe(dados.email);
      if (!existente) criados.professores++;
      idsProfessores.push(existente?.id ?? (await professores.cadastrar(dados, autor)).id);
    }

    const idsAlunos: string[] = [];
    for (const [i, nome] of ALUNOS.entries()) {
      const menor = i >= PRIMEIRO_MENOR;
      const ano = menor ? new Date().getFullYear() - 13 - (i % 4) : 1975 + (i % 30);
      const dados = pessoa(nome, i, `${ano}-0${(i % 9) + 1}-10`, menor);
      const existente = await existe(dados.email);
      if (!existente) criados.alunos++;
      idsAlunos.push(existente?.id ?? (await alunos.cadastrar(dados, autor)).id);
    }

    // Onde os cursos do 2º semestre de 2026 (seed-2026) já existem, os cursos de exemplo não são recriados.
    if ((await cursos.listar()).some((c) => maiusculas(c.nome) === maiusculas('Diaconato'))) {
      console.log('Dados fictícios criados:', { professores: criados.professores, alunos: criados.alunos });
      console.log('Cursos de 2026 presentes: os cursos e turmas de exemplo não foram recriados.');
      return;
    }

    const idsCursos = new Map((await cursos.listar()).map((c) => [maiusculas(c.nome), c.id]));
    // Os cursos são gravados em caixa alta; a busca ignora a diferença.
    const idDoCurso = (nome: string) => idsCursos.get(maiusculas(nome));
    for (const { exige, ...dados } of CURSOS) {
      if (idDoCurso(dados.nome)) continue;
      const curso = await cursos.salvar(null, { ...dados, ativo: true, preRequisitoIds: exige.map((n) => idDoCurso(n)!) }, autor);
      idsCursos.set(maiusculas(curso.nome), curso.id);
      criados.cursos++;
    }

    const ano = new Date().getFullYear() + 1;
    const existentes = await turmas.listar();
    for (const [i, { nome }] of CURSOS.entries()) {
      for (const semestre of i < 3 ? [1, 2] : [1]) {
        const cursoId = idDoCurso(nome)!;
        if (existentes.some((t) => t.cursoId === cursoId && t.ano === ano && t.semestre === semestre)) continue;
        await turmas.salvar(null, { cursoId, professorId: idsProfessores[(i * 2 + semestre - 1) % 10], semestre, ano }, autor);
        criados.turmas++;
      }
    }

    // Matrículas (sem envio de e-mail).
    const matriculas = app.get(MatriculaService);
    const matricular = async (turmaId: string, pessoaId: string) => {
      if (await prisma.matricula.findUnique({ where: { turmaId_pessoaId: { turmaId, pessoaId } } })) return;
      await matriculas.matricular({ turmaId, pessoaId }, autor, false);
      criados.matriculas++;
    };
    const turmaDe = async (curso: string, anoTurma: number) =>
      (await turmas.listar()).find((t) => t.cursoId === idDoCurso(curso) && t.ano === anoTurma && t.semestre === 1);

    // Turma já encerrada, para existir quem tenha concluído o pré-requisito.
    const base = 'Fundamentos da Fé Cristã';
    let antiga = await turmaDe(base, ano - 1);
    if (!antiga) {
      antiga = await turmas.salvar(null, { cursoId: idDoCurso(base)!, professorId: idsProfessores[0], semestre: 1, ano: ano - 1 }, autor);
      criados.turmas++;
    }
    if (antiga.situacao === 'ABERTA') {
      for (const id of idsAlunos.slice(0, 12)) await matricular(antiga.id, id);
      // O encerramento pela tela será feito em etapa posterior.
      await prisma.matricula.updateMany({ where: { turmaId: antiga.id }, data: { situacao: 'CONCLUIDO' } });
      await prisma.turma.update({ where: { id: antiga.id }, data: { situacao: 'ENCERRADA', dataConclusao: new Date(Date.UTC(ano - 1, 5, 30)) } });
    }

    const distribuicao: [string, string[]][] = [
      [base, idsAlunos.slice(12, 25)],
      ['Panorama Bíblico', idsAlunos.slice(5, 20)],
      ['Curso de Intercessão', idsAlunos.slice(0, 8)],
      ['Formação de Líderes de Célula', idsAlunos.slice(4, 12)],
      ['Ministério Infantil', idsAlunos.slice(20, 30)],
    ];
    for (const [curso, ids] of distribuicao) {
      const turma = await turmaDe(curso, ano);
      if (turma?.situacao !== 'ABERTA') continue;
      for (const id of ids) {
        const aluno = await prisma.pessoa.findUniqueOrThrow({ where: { id } });
        if (aluno.ativo) await matricular(turma.id, id);
      }
    }

    // Conteúdo das turmas de Fundamentos e Intercessão (só em turmas ainda vazias).
    const conteudos = app.get(ConteudoService);
    for (const curso of [base, 'Curso de Intercessão']) {
      const turma = await turmaDe(curso, ano);
      if (turma?.situacao !== 'ABERTA' || (await prisma.conteudo.count({ where: { turmaId: turma.id } }))) continue;
      const apostila = { nome: 'Apostila de exemplo.txt', dados: Buffer.from(`Apostila fictícia do curso ${curso}.\n`) };
      await conteudos.criar(turma.id, { titulo: '1. Boas-vindas', tipo: 'TEXTO', texto: `Bem-vindo(a) ao curso ${curso}. (Texto fictício.)` }, null, autor);
      await conteudos.criar(turma.id, { titulo: '2. Apostila', tipo: 'ARQUIVO' }, apostila, autor);
      await conteudos.criar(turma.id, { titulo: '3. Vídeo da primeira aula', tipo: 'VIDEO', link: 'https://www.youtube.com/watch?v=exemplo0001' }, null, autor);
      await conteudos.criar(turma.id, { titulo: '4. Exercício de reflexão', tipo: 'EXERCICIO', texto: 'Leia Atos 2.42-47 e anote três práticas da igreja primitiva.' }, null, autor);
      criados.conteudos += 4;
    }

    // Presença da turma encerrada: todos os concluintes alcançam o mínimo, o que libera certificados.
    if (!(await prisma.aula.count({ where: { turmaId: antiga.id } }))) {
      const concluintes = await prisma.matricula.findMany({ where: { turmaId: antiga.id }, orderBy: { pessoa: { nomeCompleto: 'asc' } } });
      for (let semana = 0; semana < 8; semana++) {
        await prisma.aula.create({
          data: {
            turmaId: antiga.id,
            data: new Date(Date.UTC(ano - 1, 3, 4 + semana * 7)),
            presencas: { create: concluintes.map((m, i) => ({ matriculaId: m.id, presente: semana >= i % 3 })) },
          },
        });
        criados.aulas++;
      }
    }

    // Turma em andamento neste semestre, com chamadas já feitas.
    const panorama = 'Panorama Bíblico';
    let emCurso = (await turmas.listar()).find((t) => t.cursoId === idDoCurso(panorama) && t.ano === ano - 1 && t.semestre === 2);
    if (!emCurso) {
      emCurso = await turmas.salvar(null, { cursoId: idDoCurso(panorama)!, professorId: idsProfessores[0], semestre: 2, ano: ano - 1 }, autor);
      criados.turmas++;
    }
    if (emCurso.situacao === 'ABERTA' && !(await prisma.aula.count({ where: { turmaId: emCurso.id } }))) {
      for (const id of idsAlunos.slice(0, 10)) await matricular(emCurso.id, id);
      const chamada = await prisma.matricula.findMany({ where: { turmaId: emCurso.id, situacao: 'CURSANDO' }, orderBy: { pessoa: { nomeCompleto: 'asc' } } });
      const presencas = app.get(PresencaService);
      for (let semana = 8; semana >= 1; semana--) {
        const dia = new Date();
        dia.setDate(dia.getDate() - semana * 7);
        // Frequências variadas: alguns alunos ficam abaixo do mínimo.
        const presentes = chamada.filter((_, i) => (semana + i) % (i % 4 === 3 ? 2 : 7) !== 0).map((m) => m.id);
        await presencas.registrar(emCurso.id, hoje(dia), presentes, autor);
        criados.aulas++;
      }
    }

    // Turmas em andamento dos demais cursos, para o painel da página inicial ter o que comparar.
    // Os 12 primeiros alunos concluíram Fundamentos, o pré-requisito de dois destes cursos.
    const outras: { curso: string; professor: number; alunos: string[]; falta: number }[] = [
      { curso: 'Curso de Intercessão', professor: 2, alunos: idsAlunos.slice(0, 7), falta: 5 },
      { curso: 'Formação de Líderes de Célula', professor: 4, alunos: idsAlunos.slice(5, 11), falta: 3 },
      { curso: 'Ministério Infantil', professor: 6, alunos: idsAlunos.slice(12, 21), falta: 9 },
    ];
    for (const { curso, professor, alunos: matriculados, falta } of outras) {
      const cursoId = idDoCurso(curso)!;
      let turma = (await turmas.listar()).find((t) => t.cursoId === cursoId && t.ano === ano - 1 && t.semestre === 2);
      if (!turma) {
        turma = await turmas.salvar(null, { cursoId, professorId: idsProfessores[professor], semestre: 2, ano: ano - 1 }, autor);
        criados.turmas++;
      }
      if (turma.situacao !== 'ABERTA' || (await prisma.aula.count({ where: { turmaId: turma.id } }))) continue;
      for (const id of matriculados) await matricular(turma.id, id);
      const chamada = await prisma.matricula.findMany({ where: { turmaId: turma.id, situacao: 'CURSANDO' }, orderBy: { pessoa: { nomeCompleto: 'asc' } } });
      for (let semana = 6; semana >= 1; semana--) {
        const dia = new Date();
        dia.setDate(dia.getDate() - semana * 7);
        // Quanto menor "falta", mais ausências.
        const presentes = chamada.filter((_, i) => (semana + i) % falta !== 0).map((m) => m.id);
        await app.get(PresencaService).registrar(turma.id, hoje(dia), presentes, autor);
        criados.aulas++;
      }
    }

    // Recados (sem envio de e-mail).
    const recados = app.get(RecadoService);
    const comRecado = [emCurso, await turmaDe(base, ano), await turmaDe('Curso de Intercessão', ano)];
    for (const turma of comRecado) {
      if (!turma || (await prisma.recado.count({ where: { turmaId: turma.id } }))) continue;
      for (const [titulo, mensagem] of [
        ['Boas-vindas', 'Graça e paz! Nosso curso começou. Confira o conteúdo da turma. (Recado fictício.)'],
        ['Próximo encontro', 'Lembrete: nosso próximo encontro será no sábado, às 9h. Tragam a Bíblia. (Recado fictício.)'],
      ]) {
        await recados.publicar(turma.id, { titulo, mensagem, enviarEmail: false }, autor);
        criados.recados++;
      }
    }

    // Logins de teste para as áreas do professor e do aluno (somente desenvolvimento).
    for (const nome of [PROFESSORES[0], ALUNOS[0]]) {
      await prisma.usuario.updateMany({
        where: { email: emailDe(nome), senhaHash: null },
        data: { senhaHash: await gerarHashSenha('123456') },
      });
    }

    console.log('Dados fictícios criados:', criados);
    console.log(`Logins de teste (senha 123456): professor ${emailDe(PROFESSORES[0])} · aluno ${emailDe(ALUNOS[0])}`);
  } finally {
    await app.close();
  }
}

semear().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exitCode = 1;
});
