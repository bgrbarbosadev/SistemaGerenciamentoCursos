# Roteiro de validação

Valide uma parte por vez e anote o que precisa mudar.

## Preparação

    npm run db:seed:demo
    npm run dev:api        (um terminal)
    npm run dev:web        (outro terminal)

Abrir http://localhost:5173. Senha de todos os logins de teste: `123456`.

| Perfil | E-mail |
|---|---|
| Secretaria | `sec@mail.com` |
| Professor | `marcos.almeida@exemplo.test` |
| Aluna | `ana.beatriz.souza@exemplo.test` |

Sem SMTP, os e-mails aparecem no terminal da API.

## 1. Acesso

- [ ] Entrar e sair.
- [ ] "Esqueci minha senha": abrir o link mostrado no terminal e definir nova senha (mínimo de 8 caracteres).
- [ ] O mesmo link não funciona duas vezes.

## 2. Cadastros (secretaria)

- [ ] Datas em dia/mês/ano: digitar e escolher pelo calendário.
- [ ] Digitar um CEP real e conferir o endereço preenchido; testar um CEP inexistente.
- [ ] Salvar um aluno ou professor novo e conferir o link de acesso no terminal.
- [ ] Salvar um formulário vazio: cada campo obrigatório mostra o aviso abaixo.
- [ ] Conferir que alunos, professores e cursos são gravados em caixa alta (e-mail continua em minúsculas).
- [ ] Conferir as janelas de confirmação (excluir, enviar link, pré-requisito, encerrar turma).
- [ ] Na página inicial, conferir o painel: cursos, turmas, alunos matriculados e frequência por curso.
- [ ] Cadastrar e editar um aluno e um professor.
- [ ] Salvar (o sistema pergunta antes; "Cancelar" não grava; o resultado aparece no topo e some sozinho); testar "Cancelar", "Inativar cadastro" e "Reenviar link" na grade.
- [ ] Na tela da turma: o botão "Alunos" abre uma janela com a grade paginada, apenas com "Cancelar matrícula"; "Matricular aluno" mostra a grade de busca por nome, com "Inserir", e após a matrícula volta aos alunos da turma; matricular de novo quem foi cancelado.
- [ ] Turmas: botões da grade na ordem Detalhes, Editar, Excluir. Na tela da turma: "Matricular aluno" no topo e Alunos, Conteúdo, Presença, Recados, Encerrar.
- [ ] Na tela da turma, Conteúdo, Presença, Recados e Encerrar turma abrem em janelas no mesmo desenho da de Alunos.
- [ ] Na lista de presença, clicar em "Inserir lista de presença", escolher Presente ou Ausente e salvar; editar e excluir uma lista pela grade.
- [ ] Abrir o calendário dos campos de data: meses e dias da semana em português, datas em dia/mês/ano.
- [ ] No painel inicial: filtrar por período (data das aulas), conferir o dia e a hora e usar "Imprimir / PDF".
- [ ] Em turma encerrada, a secretaria altera, inclui e exclui listas de presença; os certificados são recalculados.
- [ ] Em turma encerrada, na lista de alunos e em Certificados: apenas "Imprimir certificado" na coluna Ações, liberados só para quem cumpriu a presença.
- [ ] Em Certificados, "Enviar certificados": por e-mail (todos ou um) e por WhatsApp (um aluno por vez, anexando o PDF baixado).
- [ ] Colocar as imagens das assinaturas (README, "Assinaturas do certificado") e conferir um certificado impresso.
- [ ] Entrar como aluno e como professor com a senha 123456, trocar a senha e usar a nova.
- [ ] No topo do menu: alternar entre tema claro e escuro e conferir as telas.
- [ ] No menu "Backup": fazer um backup, baixar o arquivo e guardar a senha.
- [ ] Em "Restaurar backup": restaurar o arquivo baixado e entrar de novo.
- [ ] No botão "Sobre" (no menu, abaixo de Backup, e na tela de entrada): abrir a janela e testar os contatos.
- [ ] Nas turmas fictícias: conferir textos, apostila de 40 páginas, vídeos e exercícios.
- [ ] Nas grades, filtrar por Ativos, Inativos e Todos (em turmas, ativa = aberta); ao sair da tela e voltar, o filtro retorna a Ativos.
- [ ] Na grade, alternar 10, 50 e 100 registros por página e navegar entre as páginas.
- [ ] Na grade, excluir um cadastro recém-criado; tentar excluir um aluno com matrícula.
- [ ] Cadastrar um menor: o sistema exige responsável e consentimento.
- [ ] Usar o e-mail de um professor em um novo aluno: o sistema oferece usar o mesmo cadastro.
- [ ] Criar curso com frequência mínima e pré-requisito.
- [ ] Criar turma; tentar repetir curso e semestre.
- [ ] Nas grades de cursos e turmas: editar, cancelar, excluir um registro vazio e tentar excluir um com histórico.

## 3. Matrículas (secretaria)

- [ ] Matricular um aluno e conferir o e-mail no terminal.
- [ ] Em Curso de Intercessão 1/2027, matricular Miguel Farias: aparece o aviso de pré-requisito.
- [ ] Marcar desistência e reativar.

## 4. Conteúdo

- [ ] Professor: publicar texto, arquivo, vídeo real do YouTube e exercício.
- [ ] Copiar conteúdo de outra turma do mesmo curso.
- [ ] Aluna: ler, assistir e baixar; não consegue alterar.

## 5. Presença e certificado

- [ ] Professor: em Panorama Bíblico 2/2026, fazer a chamada.
- [ ] Aluna: ver a própria frequência.
- [ ] Secretaria: encerrar a turma, gerar um certificado e reabrir.
- [ ] Aluna: baixar o certificado de Fundamentos da Fé Cristã.

## 6. Recados e celular

- [ ] Professor: publicar um recado com e-mail.
- [ ] "Enviar ao grupo no WhatsApp" e "Enviar aluno por aluno" (os telefones fictícios não existem; teste com o seu número em um cadastro).
- [ ] Aluna: ver o recado na página inicial.
- [ ] Instalar no celular (só depois de publicado com HTTPS).

## 7. Piloto

- [ ] Publicar seguindo o [guia de publicação](publicacao.md), com banco vazio (sem dados fictícios).
- [ ] Enviar um e-mail de teste e conferir se não caiu no spam.
- [ ] Fazer um backup e restaurá-lo.
- [ ] Cadastrar uma turma real pequena e acompanhar por duas ou três aulas.
- [ ] Recolher as dificuldades da secretaria, do professor e dos alunos.

## Pendências conhecidas

| Tema | Situação |
|---|---|
| LGPD: exclusão de dados a pedido | **Parcial.** Só é possível excluir cadastros sem histórico; os demais, apenas inativar (sem anonimização) |
| LGPD: consentimento | Registrado somente para menores. Falta o termo para os adultos |
| LGPD: consulta ao registro de alterações | É gravado no banco, mas não há tela |
| Outros usuários da secretaria | Não há tela para criá-los; só o `npm run db:seed` |
| Modelo do certificado | Genérico, aguardando o modelo da igreja |
| Ícone do aplicativo | Genérico (cruz), aguardando o logotipo |
| Banco definitivo | A definir |
| Publicação na nuvem (Vercel) | Exige PostgreSQL, armazenamento compatível com S3 e adaptações ainda não feitas |
| Dependências | Revisar os alertas de `npm audit` antes de publicar |
