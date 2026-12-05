# Guia de publicação na Vercel (a partir do GitHub)

As telas são entregues como arquivos estáticos, o servidor roda como uma função (`api/index.js`), o banco é PostgreSQL (Neon) e os arquivos ficam no Vercel Blob. A configuração está em `vercel.json`.

## 1. Criar o projeto

1. Em https://vercel.com, entrar com a conta do GitHub.
2. **Add New → Project** e importar o repositório.
3. Manter **Root Directory** na raiz e o preset **Other**. Não alterar os comandos: eles vêm do `vercel.json`.

A primeira publicação pode falhar por falta do banco e das variáveis. É esperado.

## 2. Banco e arquivos

Na aba **Storage** do projeto:

1. Criar um banco **Neon** (PostgreSQL), na região de São Paulo, e conectá-lo ao projeto. Conferir que surgiram as variáveis `DATABASE_URL` e `DATABASE_URL_UNPOOLED`.
2. Criar um **Blob** com acesso **Private** e conectá-lo. Conferir que surgiu a variável `BLOB_READ_WRITE_TOKEN`; se não surgir, criá-la com o token mostrado nas configurações do Blob.

As funções rodam em São Paulo (`gru1`). Se o banco ficar em outra região, ajustar `regions` no `vercel.json`.

## 3. Variáveis de ambiente

Em **Settings → Environment Variables**, no ambiente **Production**:

| Variável | Valor |
|---|---|
| `JWT_SECRET` | Novo, gerado com `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `SMTP_URL` | Obrigatória. Ex.: `smtps://usuario:senha@servidor:465` |
| `EMAIL_REMETENTE` | Ex.: `Escola <endereco-verificado@exemplo.org>` |
| `APP_URL` | Opcional. Preencher se usar domínio próprio; sem ela, vale o endereço de produção da Vercel |
| `BACKUP_SENHA` | Opcional, ao menos 12 caracteres. Sem ela, a tela de Backup pede a senha |
| `ASSINATURA_COORDENACAO_NOME`, `ASSINATURA_PASTOR_NOME` | Opcionais |

Depois, em **Deployments**, usar **Redeploy**. A publicação cria ou atualiza as tabelas do banco. Prévias de outras branches não alteram o banco.

## 4. Primeiro usuário da secretaria

No seu computador, em um PowerShell na pasta do projeto, com os valores copiados da Vercel (valem só nessa janela):

    $env:DATABASE_URL = "..."
    $env:DATABASE_URL_UNPOOLED = "..."
    $env:APP_URL = "https://seu-projeto.vercel.app"
    $env:SECRETARIA_NOME = "Nome"
    $env:SECRETARIA_EMAIL = "email@exemplo.org"
    npm run db:seed

O link de primeiro acesso aparece no terminal. Abrir, definir a senha e fechar a janela do PowerShell.

**Não** rodar os comandos de dados fictícios nem copiar o banco de desenvolvimento para a nuvem: ele tem contas com a senha de teste `123456`.

## 5. Assinaturas do certificado (opcional)

No painel do Blob, enviar para a pasta `assinaturas/` os arquivos com os nomes exatos `coordenacao.png` e `pastor.png` (ou `.jpg`), sem sufixo acrescentado.

## Limites a conhecer

- O plano gratuito (Hobby) é só para uso **não comercial**.
- Ao estourar a cota gratuita do Blob, o acesso aos arquivos fica bloqueado por um período. Acompanhar o uso no painel.
- Anexos de até 20 MB são enviados do navegador direto ao Blob.
- O backup é montado na memória da função e precisa terminar em 5 minutos: atende ao porte da escola, não a vários gigabytes de anexos.
- Não há backup automático: a secretaria deve fazer e **baixar** o backup pelo menu com regularidade, guardando o arquivo fora da Vercel.
- O limite de tentativas de login é contado por função em execução, por isso é menos rígido que em um servidor único.

## Atualizações

Cada envio para a branch `main` no GitHub publica a nova versão. Fazer um backup antes de publicar mudanças no banco.
