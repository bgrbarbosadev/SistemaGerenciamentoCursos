// Teste ponta a ponta em um esquema temporário do PostgreSQL. Rodar com: npm run banco e npm run test:e2e
import { execSync, spawn } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const api = fileURLToPath(new URL('..', import.meta.url));
const banco = 'postgresql://cursos:cursos@127.0.0.1:5433/cursos?schema=e2e';
const env = {
  ...process.env,
  DATABASE_URL: banco, DATABASE_URL_UNPOOLED: banco, BLOB_READ_WRITE_TOKEN: '', JWT_SECRET: 'x'.repeat(48), APP_URL: 'http://localhost:5173',
  PORT: '3999', NODE_ENV: 'development', SMTP_URL: '', ARMAZENAMENTO_DIR: './e2e-uploads', CEP_URL: 'http://127.0.0.1:3998', BACKUP_DIR: './e2e-backups', BACKUP_SENHA: '',
  SECRETARIA_NOME: 'Teste Secretaria', SECRETARIA_EMAIL: 'secretaria@exemplo.test',
};
const limpar = () => {
  execSync(`npx prisma db execute --url "${banco}" --stdin`, { cwd: api, env, input: 'DROP SCHEMA IF EXISTS e2e CASCADE;', stdio: ['pipe', 'pipe', 'pipe'] });
  rmSync(`${api}/e2e-uploads`, { recursive: true, force: true });
  rmSync(`${api}/e2e-backups`, { recursive: true, force: true });
};
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
let cookie = '';
let falhas = 0;

async function pedir(caminho, corpo, metodo = corpo ? 'POST' : 'GET', sessao = cookie) {
  const r = await fetch(`http://localhost:3999/api${caminho}`, {
    method: metodo,
    headers: { ...(corpo && { 'Content-Type': 'application/json' }), ...(sessao && { Cookie: sessao }) },
    body: corpo && JSON.stringify(corpo),
  });
  const texto = await r.text();
  return { status: r.status, dados: texto ? JSON.parse(texto) : undefined, cookie: r.headers.get('set-cookie') };
}

function conferir(nome, ok, resposta) {
  console.log(ok ? 'OK   ' : 'FALHA', nome, ok ? '' : JSON.stringify(resposta));
  if (!ok) falhas++;
}

let servidor;
// Serviço de CEP simulado, para o teste não depender da internet.
const cep = createServer((pedido, resposta) => {
  resposta.setHeader('Content-Type', 'application/json');
  if (pedido.url.startsWith('/55555555')) return resposta.writeHead(500).end();
  resposta.end(JSON.stringify(pedido.url.startsWith('/01001000') ? { logradouro: 'Praça da Sé', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP' } : { erro: 'true' }));
}).listen(3998);
let log = '';
const ultimoCodigo = () => [...log.matchAll(/definir-senha#([\w-]+)/g)].at(-1)?.[1];

try {
  limpar();
  execSync('npx prisma migrate deploy', { cwd: api, env, stdio: 'pipe' });
  const codigo = execSync('node dist/seed.js', { cwd: api, env }).toString().match(/definir-senha#([\w-]+)/)?.[1];
  servidor = spawn('node', ['dist/main.js'], { cwd: api, env });
  servidor.stdout.on('data', (d) => (log += d));
  servidor.stderr.on('data', (d) => (log += d));
  for (let i = 0; i < 80 && !log.includes('successfully started'); i++) await esperar(250);

  // Acesso
  let r = await pedir('/cursos');
  conferir('cadastros exigem login', r.status === 401, r);
  r = await pedir('/auth/definir-senha', { codigo, senha: 'senha-de-teste-1' });
  conferir('primeiro acesso', r.status === 204, r);
  r = await pedir('/auth/definir-senha', { codigo, senha: 'senha-de-teste-2' });
  conferir('link vale uma vez', r.status === 400, r);
  r = await pedir('/auth/entrar', { email: 'secretaria@exemplo.test', senha: 'senha-de-teste-1' });
  conferir('login', r.status === 200, r);
  cookie = r.cookie.split(';')[0];

  let limitado = false;
  for (let i = 0; i < 7; i++) limitado ||= (await pedir('/auth/entrar', { email: 'tentativa@exemplo.test', senha: 'x' })).status === 429;
  conferir('limita tentativas de uma mesma conta', limitado);
  r = await pedir('/auth/entrar', { email: 'secretaria@exemplo.test', senha: 'senha-de-teste-1' });
  conferir('outra conta no mesmo endereço continua entrando', r.status === 200, r);

  // Pessoas
  const base = {
    nomeCompleto: 'Maria Professora', email: 'maria@exemplo.test', telefone: '11999990000', telefoneWhatsapp: true,
    logradouro: 'Rua A', numero: '10', complemento: '', bairro: 'Centro', cidade: 'São Paulo', uf: 'sp', cep: '01000-000',
    ministerio: 'Louvor',
  };
  r = await pedir('/professores', base);
  conferir('cadastra professor', r.status === 201 && r.dados.uf === 'SP' && r.dados.complemento === null, r);
  const professor = r.dados;
  r = await pedir('/alunos', { ...base, email: 'jovem@exemplo.test', dataNascimento: '2015-05-01' });
  conferir('menor exige responsável', r.status === 400, r);
  r = await pedir('/alunos', { ...base, email: 'jovem@exemplo.test', dataNascimento: '2015-05-01', responsavelNome: 'Pai', responsavelContato: '11988887777', consentimento: true });
  conferir('cadastra menor com consentimento', r.status === 201 && r.dados.menor && r.dados.consentimento, r);
  const aluno = r.dados;
  r = await pedir('/alunos', { ...base, dataNascimento: '1990-01-01' });
  conferir('avisa cadastro existente', r.status === 409 && r.dados.codigo === 'CADASTRO_EXISTENTE', r);
  r = await pedir('/alunos', { ...base, dataNascimento: '1990-01-01', vincularExistente: true });
  conferir('mesma pessoa vira aluno e professor', r.status === 201 && r.dados.id === professor.id && r.dados.ehProfessor, r);
  r = await pedir('/alunos', { ...base, email: 'invalido', dataNascimento: '1990-01-01' });
  conferir('valida e-mail', r.status === 400, r);
  r = await pedir(`/alunos/${aluno.id}`, { ...base, email: base.email, dataNascimento: '1990-01-01' }, 'PUT');
  conferir('não repete e-mail ao editar', r.status === 409, r);

  // Cursos
  const curso = { nome: 'Intercessão', descricao: '', frequenciaMinima: 75, ativo: true, preRequisitoIds: [] };
  r = await pedir('/cursos', curso);
  conferir('cadastra curso', r.status === 201, r);
  const a = r.dados;
  r = await pedir('/cursos', { ...curso, nome: 'intercessão' });
  conferir('não repete nome de curso', r.status === 409, r);
  r = await pedir('/cursos', { ...curso, nome: 'Intercessão avançada', preRequisitoIds: [a.id] });
  conferir('curso com pré-requisito', r.status === 201 && r.dados.preRequisitoIds[0] === a.id, r);
  const b = r.dados;
  r = await pedir(`/cursos/${a.id}`, { ...curso, preRequisitoIds: [b.id] }, 'PUT');
  conferir('recusa pré-requisito circular', r.status === 400, r);

  // Turmas
  const turma = { cursoId: a.id, professorId: professor.id, semestre: 1, ano: 2027 };
  r = await pedir('/turmas', turma);
  conferir('cria turma', r.status === 201 && r.dados.nome === 'SEMESTRE 1/2027' && r.dados.professorNome === base.nomeCompleto.toUpperCase(), r);
  r = await pedir('/turmas', turma);
  conferir('não repete turma no semestre', r.status === 409, r);
  r = await pedir('/turmas', { ...turma, semestre: 2, professorId: aluno.id });
  conferir('exige um professor', r.status === 404, r);
  r = await pedir(`/professores/${professor.id}/situacao`, { ativo: false }, 'PATCH');
  conferir('não inativa professor com turma aberta', r.status === 400, r);

  // Matrículas
  const turmaA = (await pedir('/turmas')).dados[0];
  const turmaB = (await pedir('/turmas', { ...turma, cursoId: b.id })).dados;
  log = '';
  r = await pedir('/matriculas', { turmaId: turmaA.id, pessoaId: aluno.id });
  conferir('matricula e envia primeiro acesso', r.status === 201 && r.dados.emailEnviado && !!ultimoCodigo() && log.includes('Tela de Início'), r);
  const matricula = r.dados;
  r = await pedir('/matriculas', { turmaId: turmaA.id, pessoaId: aluno.id });
  conferir('não repete matrícula', r.status === 409, r);
  r = await pedir('/matriculas', { turmaId: turmaB.id, pessoaId: aluno.id });
  conferir('avisa pré-requisito pendente', r.status === 409 && r.dados.codigo === 'PRE_REQUISITO', r);
  r = await pedir('/matriculas', { turmaId: turmaB.id, pessoaId: aluno.id, ignorarPreRequisito: true });
  conferir('secretaria decide matricular', r.status === 201, r);
  r = await pedir('/matriculas', { turmaId: turmaA.id, pessoaId: professor.id });
  conferir('professor não se matricula na própria turma', r.status === 400, r);
  r = await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'DESISTENTE' }, 'PATCH');
  conferir('marca desistência', r.status === 200 && r.dados.situacao === 'DESISTENTE', r);
  r = await pedir('/matriculas', { turmaId: turmaA.id, pessoaId: aluno.id });
  conferir('matrícula cancelada pode ser refeita', r.status === 201 && r.dados.id === matricula.id && r.dados.situacao === 'CURSANDO', r);
  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'DESISTENTE' }, 'PATCH');
  r = await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'CONCLUIDO' }, 'PATCH');
  conferir('conclusão não é manual', r.status === 400, r);
  r = await pedir(`/matriculas?turmaId=${turmaA.id}`);
  conferir('lista alunos da turma', r.status === 200 && r.dados.length === 1 && !('senhaHash' in r.dados[0]), r);

  // Conteúdo e áreas do professor e do aluno
  const entrarComo = async (pessoaId, email) => {
    log = '';
    await pedir(`/pessoas/${pessoaId}/link-acesso`, undefined, 'POST');
    for (let i = 0; i < 20 && !ultimoCodigo(); i++) await esperar(100);
    await pedir('/auth/definir-senha', { codigo: ultimoCodigo(), senha: 'senha-de-area-1' }, 'POST', '');
    return (await pedir('/auth/entrar', { email, senha: 'senha-de-area-1' }, 'POST', '')).cookie.split(';')[0];
  };
  const enviar = async (turmaId, campos, arquivo, sessao = cookie) => {
    const form = new FormData();
    for (const [k, v] of Object.entries(campos)) form.append(k, v);
    if (arquivo) form.append('arquivo', new Blob([arquivo.dados]), arquivo.nome);
    const resp = await fetch(`http://localhost:3999/api/turmas/${turmaId}/conteudos`, { method: 'POST', headers: { Cookie: sessao }, body: form });
    return { status: resp.status, dados: await resp.json() };
  };
  const arquivos = () => readdirSync(`${api}/e2e-uploads`).length;

  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'CURSANDO' }, 'PATCH');
  const doProfessor = await entrarComo(professor.id, base.email);
  const doAluno = await entrarComo(aluno.id, 'jovem@exemplo.test');

  r = await enviar(turmaA.id, { titulo: 'Apostila', tipo: 'ARQUIVO' }, { nome: 'Lição 1.txt', dados: 'conteúdo' }, doProfessor);
  conferir('professor envia arquivo com acento no nome', r.status === 201 && r.dados.arquivo.nome === 'Lição 1.txt' && !r.dados.arquivo.chave, r);
  const apostila = r.dados;
  r = await enviar(turmaA.id, { titulo: 'Perigo', tipo: 'ARQUIVO' }, { nome: 'pagina.html', dados: '<script></script>' });
  conferir('recusa tipo de arquivo', r.status === 400, r);
  r = await enviar(turmaA.id, { titulo: 'Link ruim', tipo: 'EXERCICIO', link: 'javascript:alert(1)' });
  conferir('recusa link que não é http', r.status === 400, r);
  r = await enviar(turmaA.id, { titulo: 'Vídeo', tipo: 'VIDEO', link: 'https://exemplo.test/video' });
  conferir('vídeo só do YouTube', r.status === 400, r);
  r = await enviar(turmaA.id, { titulo: 'Intruso', tipo: 'TEXTO', texto: 'x' }, null, doAluno);
  conferir('aluno não publica', r.status === 403, r);
  r = await pedir(`/turmas/${turmaA.id}/conteudos`, undefined, 'GET', doAluno);
  conferir('aluno lê a turma dele', r.status === 200 && r.dados.length === 1, r);
  const baixado = await fetch(`http://localhost:3999/api/conteudos/${apostila.id}/arquivo`, { headers: { Cookie: doAluno } });
  conferir('aluno baixa o arquivo', baixado.status === 200 && (await baixado.text()) === 'conteúdo' && baixado.headers.get('content-disposition').startsWith('attachment'));
  r = await pedir('/minhas-turmas', undefined, 'GET', doAluno);
  conferir('aluno vê suas turmas', r.status === 200 && r.dados.cursando.length === 2 && !r.dados.lecionando.length, r);
  r = await pedir(`/minhas-turmas/${turmaA.id}/alunos`, undefined, 'GET', doAluno);
  conferir('aluno não vê contatos', r.status === 403, r);
  r = await pedir(`/minhas-turmas/${turmaA.id}/alunos`, undefined, 'GET', doProfessor);
  conferir('professor vê contatos', r.status === 200 && r.dados[0].telefone, r);

  const outra = (await pedir('/turmas', { ...turma, semestre: 2 })).dados;
  r = await pedir(`/turmas/${outra.id}/conteudos`, undefined, 'GET', doAluno);
  conferir('aluno não vê outra turma', r.status === 404, r);
  r = await pedir(`/turmas/${outra.id}/conteudos/origens`, undefined, 'GET', doProfessor);
  conferir('oferece turma anterior para cópia', r.status === 200 && r.dados[0]?.id === turmaA.id, r);
  r = await pedir(`/turmas/${outra.id}/conteudos/copiar`, { origemTurmaId: turmaA.id }, 'POST', doProfessor);
  conferir('copia sem duplicar arquivo', r.status === 201 && r.dados.copiados === 1 && arquivos() === 1, r);
  r = await pedir(`/turmas/${outra.id}/conteudos/copiar`, { origemTurmaId: turmaA.id });
  conferir('cópia repetida não duplica', r.dados.copiados === 0, r);
  r = await pedir(`/conteudos/${apostila.id}`, undefined, 'DELETE', doProfessor);
  conferir('arquivo em uso é mantido', r.status === 204 && arquivos() === 1, r);
  const copia = (await pedir(`/turmas/${outra.id}/conteudos`)).dados[0];
  r = await pedir(`/conteudos/${copia.id}`, undefined, 'DELETE');
  conferir('arquivo sem uso é apagado', r.status === 204 && arquivos() === 0, r);
  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'DESISTENTE' }, 'PATCH');
  r = await pedir(`/turmas/${turmaA.id}/conteudos`, undefined, 'GET', doAluno);
  conferir('desistente perde o acesso à turma', r.status === 404, r);

  // Presença, encerramento e certificado
  const diasAtras = (n) => { const d = new Date(Date.now() - n * 86400000); return new Intl.DateTimeFormat('sv-SE').format(d); };
  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'CURSANDO' }, 'PATCH');
  const chamada = `/turmas/${turmaA.id}/presencas`;
  r = await pedir(`/turmas/${turmaA.id}/encerrar`, { dataConclusao: diasAtras(0) });
  conferir('não encerra sem aulas', r.status === 400, r);
  r = await pedir(`${chamada}/${diasAtras(14)}`, { presentes: [matricula.id] }, 'PUT', doProfessor);
  conferir('professor registra presença', r.status === 200 && r.dados.alunos[0].percentual === 100, r);
  r = await pedir(`${chamada}/${diasAtras(7)}`, { presentes: [] }, 'PUT', doProfessor);
  conferir('falta reduz o percentual', r.dados.alunos[0].percentual === 50 && !r.dados.alunos[0].atingiuMinimo, r);
  r = await pedir(`${chamada}/${diasAtras(-3)}`, { presentes: [] }, 'PUT', doProfessor);
  conferir('recusa data futura', r.status === 400, r);
  r = await pedir(`${chamada}/2026-02-31`, { presentes: [] }, 'PUT', doProfessor);
  conferir('recusa data inexistente', r.status === 400, r);
  r = await pedir(chamada, undefined, 'GET', doAluno);
  conferir('aluno não vê a lista de presença', r.status === 403, r);
  r = await pedir(`/minhas-turmas/${turmaA.id}/frequencia`, undefined, 'GET', doAluno);
  conferir('aluno vê a própria frequência', r.status === 200 && r.dados.percentual === 50 && !('alunos' in r.dados), r);
  r = await pedir(chamada);
  conferir('secretaria consulta a lista', r.status === 200 && r.dados.aulas.length === 2, r);
  for (const n of [5, 4]) await pedir(`${chamada}/${diasAtras(n)}`, { presentes: [matricula.id] }, 'PUT');
  r = await pedir(`${chamada}/${diasAtras(4)}`, undefined, 'DELETE');
  conferir('exclui aula', r.status === 204, r);
  await pedir(`${chamada}/${diasAtras(4)}`, { presentes: [matricula.id] }, 'PUT');
  r = await pedir(`/certificados/${matricula.id}/pdf`, undefined, 'GET', doAluno);
  conferir('sem certificado antes de encerrar', r.status === 404, r);
  r = await pedir(`/turmas/${turmaA.id}/encerrar`, { dataConclusao: diasAtras(0) }, 'POST', doProfessor);
  conferir('só a secretaria encerra', r.status === 403, r);
  r = await pedir(`/turmas/${turmaA.id}/encerrar`, { dataConclusao: diasAtras(0) });
  conferir('encerra e aprova com 75%', r.status === 200 && r.dados.concluintes === 1, r);
  r = await pedir(`${chamada}/${diasAtras(1)}`, { presentes: [] }, 'PUT', doProfessor);
  conferir('turma encerrada não aceita presença', r.status === 400, r);
  r = await pedir('/certificados/meus', undefined, 'GET', doAluno);
  conferir('certificado disponível para o aluno', r.status === 200 && r.dados.length === 1, r);
  log = '';
  r = await pedir(`/certificados/turmas/${turmaA.id}/enviar`, undefined, 'POST');
  await new Promise((ok) => setTimeout(ok, 300));
  conferir('envia os certificados por e-mail com anexo', r.status === 201 && r.dados.enviados === 1 && !r.dados.falhas.length && log.includes('Anexos: Certificado - '), { r, log });
  r = await pedir(`/certificados/${matricula.id}/enviar`, undefined, 'POST');
  conferir('envia o certificado de um aluno', r.status === 201 && r.dados.enviados === 1, r);
  r = await pedir(`/certificados/${matricula.id}/enviar`, undefined, 'POST', doProfessor);
  conferir('só a secretaria envia certificado', r.status === 403, r);
  r = await pedir(chamada, undefined, 'GET', doProfessor);
  conferir('encerrada: professor só consulta', r.dados.editavel === false, r);
  r = await pedir(`${chamada}/${diasAtras(2)}`, { presentes: [] }, 'PUT');
  conferir('encerrada: secretaria inclui lista', r.status === 200 && r.dados.editavel === true && r.dados.aulas.length === 5, r);
  for (const n of [7, 5]) await pedir(`${chamada}/${diasAtras(n)}`, { presentes: [] }, 'PUT');
  r = await pedir('/certificados/meus', undefined, 'GET', doAluno);
  conferir('encerrada: abaixo do mínimo perde o certificado', r.dados.length === 0, r);
  for (const n of [7, 5, 2]) await pedir(`${chamada}/${diasAtras(n)}`, { presentes: [matricula.id] }, 'PUT');
  r = await pedir('/certificados/meus', undefined, 'GET', doAluno);
  conferir('encerrada: ao atingir o mínimo o certificado volta', r.dados.length === 1, r);
  r = await pedir(`${chamada}/${diasAtras(2)}`, undefined, 'DELETE', doProfessor);
  conferir('encerrada: professor não exclui', r.status === 400, r);
  r = await pedir(`${chamada}/${diasAtras(2)}`, undefined, 'DELETE');
  conferir('encerrada: secretaria exclui lista', r.status === 204, r);
  r = await pedir(`/turmas/${turmaA.id}/reabrir`, undefined, 'POST');
  await pedir(`/turmas/${turmaA.id}/encerrar`, { dataConclusao: diasAtras(3) });
  r = await pedir(`${chamada}/${diasAtras(1)}`, { presentes: [] }, 'PUT');
  conferir('encerrada: recusa aula depois da conclusão', r.status === 400 && r.dados.message.includes('concluída'), r);
  await pedir(`/turmas/${turmaA.id}/reabrir`, undefined, 'POST');
  await pedir(`/turmas/${turmaA.id}/encerrar`, { dataConclusao: diasAtras(0) });
  const pdf = await fetch(`http://localhost:3999/api/certificados/${matricula.id}/pdf`, { headers: { Cookie: doAluno } });
  conferir('aluno baixa o PDF', pdf.status === 200 && Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString() === '%PDF-');
  r = await pedir(`/certificados/${matricula.id}/pdf`, undefined, 'GET', doProfessor);
  conferir('outra pessoa não baixa', r.status === 404, r);
  r = await pedir(`/turmas/${turmaA.id}/reabrir`, undefined, 'POST');
  conferir('secretaria reabre', r.status === 204, r);
  r = await pedir('/certificados/meus', undefined, 'GET', doAluno);
  conferir('reabertura recolhe o certificado', r.dados.length === 0, r);
  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'DESISTENTE' }, 'PATCH');

  // Recados
  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'CURSANDO' }, 'PATCH');
  log = '';
  r = await pedir(`/turmas/${turmaA.id}/recados`, { titulo: 'Aviso', mensagem: 'Aula no sábado.', enviarEmail: true }, 'POST', doProfessor);
  conferir('professor publica e envia por e-mail', r.status === 201 && r.dados.emails.enviados === 1 && log.includes('AULA NO SÁBADO.'), r);
  const recado = r.dados;
  log = '';
  r = await pedir(`/recados/${recado.id}/reenviar`, undefined, 'POST', doProfessor);
  conferir('reenvio não repete o que já saiu', r.status === 201 && !log.includes('Aula no sábado.'), r);
  r = await pedir(`/turmas/${turmaA.id}/recados`, undefined, 'GET', doAluno);
  conferir('aluno recebe o recado sem dados de envio', r.status === 200 && r.dados.length === 1 && !('emails' in r.dados[0]), r);
  r = await pedir('/recados/meus', undefined, 'GET', doAluno);
  conferir('recados na página inicial do aluno', r.dados[0]?.cursoNome === curso.nome.toUpperCase(), r);
  r = await pedir(`/turmas/${turmaA.id}/recados`, { titulo: 'Intruso', mensagem: 'x y', enviarEmail: false }, 'POST', doAluno);
  conferir('aluno não publica recado', r.status === 403, r);
  r = await pedir(`/recados/${recado.id}`, undefined, 'DELETE', doProfessor);
  conferir('professor exclui o recado', r.status === 204, r);
  await pedir(`/matriculas/${matricula.id}/situacao`, { situacao: 'DESISTENTE' }, 'PATCH');

  // Link de acesso e perfis
  r = await pedir(`/pessoas/${aluno.id}/link-acesso`, undefined, 'POST');
  conferir('envia link de acesso', r.status === 204 && !!ultimoCodigo(), r);
  await pedir('/auth/definir-senha', { codigo: ultimoCodigo(), senha: 'senha-do-aluno-1' }, 'POST', '');
  r = await pedir('/auth/entrar', { email: 'jovem@exemplo.test', senha: 'senha-do-aluno-1' }, 'POST', '');
  conferir('aluno entra', r.status === 200, r);
  const sessaoAluno = r.cookie?.split(';')[0];
  r = await pedir('/alunos', undefined, 'GET', sessaoAluno);
  conferir('aluno não acessa cadastros', r.status === 403, r);
  r = await pedir(`/alunos/${aluno.id}/situacao`, { ativo: false }, 'PATCH');
  conferir('inativa aluno', r.status === 200 && r.dados.ativo === false, r);
  r = await pedir('/auth/eu', undefined, 'GET', sessaoAluno);
  conferir('inativo perde o acesso', r.status === 401, r);

  // Painel da página inicial
  r = await pedir('/painel');
  conferir('painel traz os números por curso', r.status === 200 && r.dados.cursos === r.dados.porCurso.length && r.dados.alunosMatriculados === 1, r);
  conferir('painel não traz dados pessoais', !JSON.stringify(r.dados).includes('@'), r);
  const totalAulas = r.dados.aulas;
  r = await pedir('/painel?de=2000-01-01&ate=2000-12-31');
  conferir('painel: período sem aulas vem vazio', r.status === 200 && r.dados.aulas === 0 && r.dados.turmas === 0 && r.dados.alunosMatriculados === 0 && r.dados.frequenciaMedia === null && !r.dados.porCurso.length, r);
  r = await pedir('/painel?de=2000-01-01');
  conferir('painel: período que cobre tudo conta todas as aulas', r.status === 200 && totalAulas > 0 && r.dados.aulas === totalAulas, r);
  r = await pedir('/painel?de=2026-02-01&ate=2026-01-01');
  conferir('painel: período invertido é recusado', r.status === 400, r);
  r = await pedir('/painel?de=ontem');
  conferir('painel: data inválida é recusada', r.status === 400, r);

  // Backup pelo sistema
  r = await pedir('/backup');
  conferir('backup: informa se há senha no servidor', r.status === 200 && Array.isArray(r.dados.arquivos), r);
  const temSenhaDeBackup = r.dados.senhaConfigurada;
  if (!temSenhaDeBackup) {
    r = await pedir('/backup', {});
    conferir('backup: exige senha', r.status === 400, r);
    r = await pedir('/backup', { senha: 'curta' });
    conferir('backup: recusa senha curta', r.status === 400, r);
  }
  r = await pedir('/backup', temSenhaDeBackup ? {} : { senha: 'senha-de-backup-teste' });
  conferir('backup: cria o arquivo', r.status === 201 && /^backup-[0-9]{8}-[0-9]{6}\.bin$/.test(r.dados.nome), r);
  const arquivoBackup = r.dados.nome;
  r = await pedir('/backup');
  conferir('backup: aparece na lista', r.dados.arquivos.some((b) => b.nome === arquivoBackup && b.tamanho > 1000), r);
  const copiaBaixada = await fetch(`http://localhost:3999/api/backup/${arquivoBackup}`, { headers: { Cookie: cookie } });
  conferir('backup: a secretaria baixa o arquivo', copiaBaixada.status === 200 && (await copiaBaixada.arrayBuffer()).byteLength > 1000, copiaBaixada.status);
  const copiaSemLogin = await fetch(`http://localhost:3999/api/backup/${arquivoBackup}`);
  conferir('backup: sem login não baixa', copiaSemLogin.status === 401, copiaSemLogin.status);
  r = await pedir('/backup/..%2F..%2Fpackage.json');
  conferir('backup: recusa outro arquivo', r.status === 404, r);
  r = await pedir('/backup', undefined, 'GET', doProfessor);
  conferir('backup: somente a secretaria', r.status === 403, r);

  // Caixa alta
  r = await pedir('/alunos', { ...base, nomeCompleto: 'joão da conceição', email: 'Caixa@Exemplo.test', ministerio: 'ação social', dataNascimento: '1990-01-01' });
  conferir('cadastro em caixa alta, com acentos e e-mail preservado', r.status === 201 && r.dados.nomeCompleto === 'JOÃO DA CONCEIÇÃO' && r.dados.ministerio === 'AÇÃO SOCIAL' && r.dados.logradouro === 'RUA A' && r.dados.email === 'caixa@exemplo.test', r);
  r = await pedir('/cursos', { nome: 'teologia básica', frequenciaMinima: 75, ativo: true, preRequisitoIds: [] });
  conferir('curso em caixa alta', r.status === 201 && r.dados.nome === 'TEOLOGIA BÁSICA', r);
  const professor2 = (await pedir('/professores', { ...base, nomeCompleto: 'outro professor', email: 'outro@exemplo.test' })).dados;
  const turmaNova = (await pedir('/turmas', { cursoId: r.dados.id, professorId: professor2.id, semestre: 2, ano: 2027 })).dados;
  r = await pedir(`/turmas/${turmaNova.id}/recados`, { titulo: 'aviso', mensagem: 'material em https://Exemplo.test/AbC e Duvida@Exemplo.test até sábado', enviarEmail: false });
  conferir('recado em caixa alta, preservando link e e-mail', r.status === 201 && r.dados.titulo === 'AVISO' && r.dados.mensagem === 'MATERIAL EM https://Exemplo.test/AbC E Duvida@Exemplo.test ATÉ SÁBADO', r);
  conferir('nome da turma em caixa alta', turmaNova.nome === 'SEMESTRE 2/2027', turmaNova);

  // Exclusão de curso e turma
  const descartavel = (await pedir('/cursos', { nome: 'descartável', frequenciaMinima: 75, ativo: true, preRequisitoIds: [] })).dados;
  const vazia = (await pedir('/turmas', { cursoId: descartavel.id, professorId: professor2.id, semestre: 1, ano: 2030 })).dados;
  r = await pedir(`/cursos/${descartavel.id}`, undefined, 'DELETE');
  conferir('não exclui curso com turma', r.status === 409, r);
  r = await pedir(`/turmas/${turmaNova.id}`, undefined, 'DELETE');
  conferir('não exclui turma com recado', r.status === 409, r);
  r = await pedir(`/turmas/${vazia.id}`, undefined, 'DELETE');
  conferir('exclui turma vazia', r.status === 204, r);
  r = await pedir(`/cursos/${descartavel.id}`, undefined, 'DELETE');
  conferir('exclui curso sem turma', r.status === 204, r);

  // Telefone
  r = await pedir('/alunos', { ...base, email: 'fone@exemplo.test', telefone: '24988884444', dataNascimento: '1990-01-01' });
  conferir('telefone gravado com máscara', r.status === 201 && r.dados.telefone === '(24) 98888-4444', r);

  // CEP
  r = await pedir('/enderecos/cep/01001-000');
  conferir('consulta o CEP em caixa alta', r.status === 200 && r.dados.logradouro === 'PRAÇA DA SÉ' && r.dados.cidade === 'SÃO PAULO', r);
  r = await pedir('/enderecos/cep/99999999');
  conferir('CEP inexistente', r.status === 404, r);
  r = await pedir('/enderecos/cep/55555555');
  conferir('serviço de CEP fora do ar', r.status === 503, r);
  r = await pedir('/enderecos/cep/123');
  conferir('CEP incompleto é recusado', r.status === 400, r);
  r = await pedir('/enderecos/cep/01001000', undefined, 'GET', '');
  conferir('consulta de CEP exige login', r.status === 401, r);

  // Exclusão
  r = await pedir(`/alunos/${aluno.id}`, undefined, 'DELETE');
  conferir('não exclui aluno com matrícula', r.status === 409, r);
  const novo = { ...base, email: 'excluir@exemplo.test', dataNascimento: '1990-01-01' };
  const semHistorico = (await pedir('/alunos', novo)).dados;
  r = await pedir(`/alunos/${semHistorico.id}`, undefined, 'DELETE');
  conferir('exclui aluno sem histórico', r.status === 200 && r.dados.cadastroApagado === true, r);
  r = await pedir(`/alunos/${semHistorico.id}`);
  conferir('cadastro excluído some', r.status === 404, r);
  const dupla = (await pedir('/alunos', novo)).dados;
  await pedir('/professores', { ...novo, vincularExistente: true });
  r = await pedir(`/alunos/${dupla.id}`, undefined, 'DELETE');
  conferir('com dois perfis, sai só da lista', r.status === 200 && r.dados.cadastroApagado === false, r);
  r = await pedir(`/professores/${dupla.id}`);
  conferir('continua como professor', r.status === 200, r);
  r = await pedir(`/professores/${dupla.id}`, undefined, 'DELETE');
  conferir('exclui professor sem turma', r.status === 200 && r.dados.cadastroApagado === true, r);

  // Senha provisória de testes: troca obrigatória no primeiro acesso.
  execSync('node dist/seed-senhas.js', { cwd: api, env, stdio: 'pipe' });
  r = await pedir('/auth/eu');
  conferir('senha de teste não altera a secretaria', r.status === 200 && r.dados.trocarSenha === false, r);
  r = await pedir('/auth/entrar', { email: 'outro@exemplo.test', senha: '123456' }, 'POST', '');
  conferir('entra com a senha provisória e é avisado da troca', r.status === 200 && r.dados.trocarSenha === true, r);
  const provisoria = r.cookie.split(';')[0];
  r = await pedir('/turmas/minhas', undefined, 'GET', provisoria);
  conferir('senha provisória não usa o sistema', r.status === 403 && r.dados.message.includes('provisória'), r);
  r = await pedir('/auth/trocar-senha', { senha: '1234567' }, 'POST', provisoria);
  conferir('recusa senha nova curta', r.status === 400, r);
  r = await pedir('/auth/trocar-senha', { senha: 'minha-senha-nova' }, 'POST', provisoria);
  conferir('troca a senha', r.status === 200 && r.dados.trocarSenha === false, r);
  const definitiva = r.cookie?.split(';')[0];
  r = await pedir('/auth/eu', undefined, 'GET', provisoria);
  conferir('sessão provisória deixa de valer', r.status === 401, r);
  r = await pedir('/recados/meus', undefined, 'GET', definitiva);
  conferir('com a senha nova usa o sistema', r.status === 200, r);
  r = await pedir('/auth/trocar-senha', { senha: 'outra-senha-nova' }, 'POST', definitiva);
  conferir('sem pendência não troca por este caminho', r.status === 400, r);
  r = await pedir('/auth/entrar', { email: 'outro@exemplo.test', senha: '123456' }, 'POST', '');
  conferir('senha provisória deixa de entrar', r.status === 401, r);

  // Restauração de backup.
  const senhaCopia = 'senha-da-restauracao';
  const paraRestaurar = (await pedir('/backup', { senha: senhaCopia })).dados.nome;
  const bytes = await (await fetch(`http://localhost:3999/api/backup/${paraRestaurar}`, { headers: { Cookie: cookie } })).arrayBuffer();
  const depois = (await pedir('/cursos', { nome: 'criado depois do backup', frequenciaMinima: 75, ativo: true, preRequisitoIds: [] })).dados;
  const enviarBackup = async (campos, conteudo, sessao = cookie) => {
    const formulario = new FormData();
    for (const [chave, valor] of Object.entries(campos)) formulario.set(chave, valor);
    if (conteudo) formulario.set('arquivo', new Blob([conteudo]), 'copia.bin');
    const resposta = await fetch('http://localhost:3999/api/backup/restaurar', { method: 'POST', headers: { Cookie: sessao }, body: formulario });
    return { status: resposta.status, dados: await resposta.json() };
  };
  r = await enviarBackup({ senha: 'senha-errada-de-todo' }, bytes);
  conferir('restauração recusa senha errada', r.status === 400 && r.dados.message.includes('Senha incorreta'), r);
  r = await enviarBackup({ senha: senhaCopia }, Buffer.from('isto não é um backup, é só um texto qualquer para o teste'));
  conferir('restauração recusa outro arquivo', r.status === 400, r);
  r = await enviarBackup({ senha: senhaCopia });
  conferir('restauração exige escolher um backup', r.status === 400, r);
  r = await enviarBackup({ senha: senhaCopia }, bytes, definitiva);
  conferir('restauração somente pela secretaria', r.status === 403, r);
  r = await pedir(`/cursos/${depois.id}`);
  conferir('tentativas recusadas não mudam nada', r.status === 200, r);
  r = await enviarBackup({ senha: senhaCopia }, bytes);
  conferir('restaura a partir do arquivo', r.status === 200 && /^backup-.+bin$/.test(r.dados.copiaAnterior), r);
  const copiaAnterior = r.dados.copiaAnterior;
  r = await pedir('/auth/eu');
  conferir('restauração encerra as sessões', r.status === 401, r);
  // Outra conta de e-mail na chave do limite não é necessária: ainda há tentativas para a secretaria.
  const entrarSecretaria = async () => (await pedir('/auth/entrar', { email: 'secretaria@exemplo.test', senha: 'senha-de-teste-1' }, 'POST', '')).cookie.split(';')[0];
  cookie = await entrarSecretaria();
  r = await pedir(`/cursos/${depois.id}`);
  conferir('dados voltam ao momento do backup', r.status === 404, r);
  r = await pedir('/cursos');
  conferir('sistema continua funcionando após restaurar', r.status === 200 && r.dados.length > 0, r);
  await esperar(1100);
  r = await enviarBackup({ nome: copiaAnterior, senha: senhaCopia });
  conferir('restaura um backup guardado e desfaz a restauração', r.status === 200, r);
  cookie = await entrarSecretaria();
  r = await pedir(`/cursos/${depois.id}`);
  conferir('o curso criado depois reaparece', r.status === 200, r);
} catch (erro) {
  conferir('execução', false, String(erro.stderr ?? erro.stack ?? erro));
  console.log(log.slice(-3000));
} finally {
  servidor?.kill();
  cep.close();
  await esperar(500);
  limpar();
  console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
  process.exitCode = falhas ? 1 : 0;
}
