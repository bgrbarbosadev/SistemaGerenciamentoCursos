# Guia de publicação: computador da igreja

Este é o caminho que o projeto atende hoje, com SQLite e arquivos em disco. A nuvem (Vercel) ainda exige as adaptações listadas nas [pendências](validacao.md#pendências-conhecidas).

## Antes de começar

- Computador sempre ligado, com nobreak e internet estável.
- Node.js 22 ou superior.
- Um endereço **HTTPS**. Sem ele o login não funciona fora do próprio computador. Opção prevista: Cloudflare Tunnel, que requer domínio próprio.
- Um serviço de e-mail com SMTP (conferir o limite diário do plano gratuito).

## Instalação

1. Copiar o projeto (sem `node_modules`, `.env`, bancos e `uploads`) e rodar `npm ci`.
2. Copiar `apps/api/.env.producao.example` para `apps/api/.env` e preencher.
3. `npm run build`
4. `npm run db:deploy`
5. `npm run email:teste -- seu-email@exemplo.com`
6. `npm run db:seed` (envia o primeiro acesso da secretaria por e-mail)
7. `npm start`

Um único processo entrega as telas e a API na porta definida (3000). Aponte o túnel para `http://localhost:3000`.

Não rodar `npm run db:seed:demo` nem copiar o banco de desenvolvimento: ele tem usuários de teste com senha fraca.

Para o sistema voltar sozinho após reiniciar o computador, criar no Agendador de Tarefas uma tarefa "ao iniciar o computador" que execute `npm start` na pasta do projeto.

## Backup

Definir no `.env` uma `BACKUP_SENHA` com ao menos 12 caracteres e **guardá-la fora do computador**: sem ela o backup não abre.

    npm run backup

O backup também pode ser feito e baixado pela secretaria no item **Backup** do menu. Na mesma tela, **Restaurar backup** substitui os dados atuais pelos de um arquivo escolhido no computador, depois de guardar uma cópia do estado atual com a mesma senha.

Gera um arquivo criptografado com o banco e os arquivos em `BACKUP_DIR` e mantém os 30 mais recentes. Aponte `BACKUP_DIR` para outro disco ou para uma pasta sincronizada.

Agendamento diário (Prompt de Comando como administrador):

    schtasks /Create /SC DAILY /ST 22:00 /TN "Backup Cursos" /TR "cmd /c cd /d C:\GestaoCursos && npm run backup >> backup.log 2>&1"

### Restauração (testar a cada 3 meses)

    npm run restaurar -- caminho\do\backup.bin restaurado

Cria a pasta com `banco.db` e `uploads`, sem alterar o sistema em uso. Para substituir: parar o sistema, guardar os atuais, copiar `banco.db` sobre o arquivo indicado em `DATABASE_URL` (relativo a `apps/api/prisma`) e `uploads` para `ARMAZENAMENTO_DIR`. Depois de conferir, apagar a pasta restaurada, que não é criptografada.

## Atualização

1. `npm run backup`
2. Parar o sistema
3. Copiar a nova versão, `npm ci`, `npm run build`, `npm run db:deploy`
4. `npm start`
