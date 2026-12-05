# Gestão de Cursos: Escola de Capacitação Ministerial

Servidor em NestJS (`apps/api`) e telas em React (`apps/web`). O banco é PostgreSQL.

## Requisitos

Node.js 22 e Docker (para o banco local).

## Primeira execução

1. Instalar as dependências: `npm install`
2. Se não existir `apps/api/.env`, copiar de `apps/api/.env.example` e preencher `JWT_SECRET`.
3. Em `apps/api/.env`, preencher `SECRETARIA_NOME` e `SECRETARIA_EMAIL`.
4. Subir o banco, com o Docker aberto: `npm run banco`
5. Criar as tabelas: `npm run db:deploy`
6. Criar o usuário da secretaria: `npm run db:seed`. O link de primeiro acesso aparece no terminal.

## Dados fictícios

    npm run db:seed:demo

Cria 30 alunos (5 menores), 10 professores, 5 cursos, 10 turmas (uma encerrada e uma em andamento, ambas com presenças), as matrículas, recados e o conteúdo de duas turmas. Define a senha `123456` para `marcos.almeida@exemplo.test` (professor) e `ana.beatriz.souza@exemplo.test` (aluna). Só funciona em desenvolvimento, exige um usuário da secretaria e pode ser repetido sem duplicar. Os demais registros fictícios não têm senha. **Cada nova tela deve acrescentar seus dados em `apps/api/src/seed-demo.ts`.**

    npm run db:seed:2026

Depois do anterior: cria os cursos Intercessão, Bíblia, Diaconato, Escola de Líderes e Adoração, com turmas do 2º semestre de 2026, 14 alunos cada e uma aula por quinta-feira de 06/08 a 26/11/2026. Na primeira execução, inativa os cinco cursos fictícios anteriores. Enquanto esses cursos de 2026 existirem, `db:seed:demo` só recria alunos e professores.

    npm run db:seed:iniciacao

Cria o curso Iniciação Ministerial, com 12 alunos novos e 13 aulas às quintas-feiras de 06/08 a 29/10/2026. A turma fica encerrada em 29/10/2026, com 10 aprovados e 2 reprovados por frequência, para emitir os certificados.

    npm run db:seed:conteudo

Preenche as turmas dos cursos de demonstração com todos os tipos de conteúdo (textos, apostila em PDF de 40 páginas, roteiro, vídeos como buscas temáticas do YouTube e exercícios) e dois recados.

    npm run db:seed:senhas

**Somente para testes:** dá a senha provisória `123456` a todos os alunos e professores (a secretaria não muda). No primeiro acesso o sistema exige uma senha nova, com ao menos 8 caracteres.

## Assinaturas do certificado

Todos os certificados saem com as mesmas duas assinaturas. Coloque as imagens (PNG de preferência com fundo transparente, ou JPG) em `apps/api/uploads/assinaturas/`, com os nomes `coordenacao.png` e `pastor.png`. Os nomes impressos sob a linha são definidos em `apps/api/.env` (`ASSINATURA_COORDENACAO_NOME` e `ASSINATURA_PASTOR_NOME`; exigem reiniciar o servidor). Sem a imagem, sai um traço marcado como "assinatura de exemplo". Use somente assinaturas autorizadas por quem assina.

## Dia a dia

Com o Docker aberto, subir o banco uma vez (`npm run banco`) e, em dois terminais:

    npm run dev:api
    npm run dev:web

Abrir http://localhost:5173. Sem SMTP configurado, os e-mails aparecem no terminal da API.

## Organização das telas (`apps/web/src`)

| Pasta | O que fica nela |
|---|---|
| `componentes/` | Peças reutilizadas em qualquer tela: `ui` (campos, botões, cartões), `grade` (grade e paginação), `janela`, `data` (calendário), `avisos` e `layout` (menu, molduras, tema, Sobre) |
| `modulos/` | Uma pasta por assunto (acesso, pessoas, cursos, turmas, presença, recados, certificados, backup etc.), com as telas e as partes que só elas usam |
| `hooks/` | Comportamentos repetidos: carregar dados, enviar formulário, executar ação, abrir janela |
| `servicos/` | Conversa com o servidor, avisos, confirmações, certificado e tema |
| `utils/` e `tipos/` | Datas, máscaras, textos e os formatos dos dados |

As rotas ficam em `rotas.tsx`; `main.tsx` só inicia a aplicação. Antes de criar um elemento em uma tela, verifique se já existe em `componentes/`.

## Arquivos enviados

No computador, ficam em `apps/api/uploads` (variável `ARMAZENAMENTO_DIR`). Com `BLOB_READ_WRITE_TOKEN`, como na Vercel, vão para o Vercel Blob. O backup leva o banco e os anexos juntos.

## Certificado

O modelo genérico do PDF está em `apps/api/src/modules/certificado/certificado.pdf.ts`.

## Verificação

    npm test
    npm run test:e2e
    npm run build

O teste de ponta a ponta precisa do banco no ar (`npm run banco`). No Windows, pare a API antes do `npm run build`: em execução, ela bloqueia o arquivo do Prisma (erro `EPERM`).

## Dados do antigo SQLite

Quem usava a versão anterior copia os dados para um PostgreSQL **vazio** (depois de `npm run db:deploy`):

    npm run migrar:sqlite

Lê `apps/api/prisma/dev.db` sem alterá-lo. Backups `.bin` daquela versão não são aceitos pela atual.

## Documentação

- [Roteiro de validação](docs/validacao.md)
- [Publicação na Vercel](docs/publicacao-vercel.md)
- [Publicação em um computador próprio e backup](docs/publicacao.md)
- Demais requisitos e modelos na pasta [docs](docs/)
