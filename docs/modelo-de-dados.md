# Gestão de Cursos: modelo de dados

Status: primeira versão, para revisão.

## Estrutura

```
Curso
└── Turma (ex.: Semestre 1/2027)
    ├── Alunos (matrículas)
    ├── Professor (um por turma)
    ├── Conteúdo (pasta da turma)
    ├── Recados
    └── Lista de presença (professor e secretaria)
```

## Diagrama

```mermaid
erDiagram
    PESSOA ||--o| USUARIO : "acessa com"
    USUARIO ||--o{ TOKEN_ACESSO : recebe
    CURSO ||--o{ TURMA : oferece
    CURSO ||--o{ PRE_REQUISITO : exige
    PESSOA ||--o{ TURMA : leciona
    TURMA ||--o{ MATRICULA : recebe
    PESSOA ||--o{ MATRICULA : faz
    TURMA ||--o{ AULA : registra
    AULA ||--o{ PRESENCA : lista
    MATRICULA ||--o{ PRESENCA : marca
    TURMA ||--o{ CONTEUDO : guarda
    ARQUIVO ||--o{ CONTEUDO : "usado em"
    TURMA ||--o{ RECADO : publica
    RECADO ||--o{ ENVIO_EMAIL : gera
    MATRICULA ||--o{ ENVIO_EMAIL : recebe
```

## Tabelas

| Tabela | Campos principais |
|---|---|
| Pessoa | id, nome completo, e-mail, telefone, tem WhatsApp, endereço (logradouro, número, complemento, bairro, cidade, UF, CEP), ministério (opcional), data de nascimento, é aluno, é professor, ativo |
| Pessoa (menores) | nome do responsável, contato do responsável, data do consentimento |
| Usuario | id, pessoa, e-mail de login (único), hash da senha (vazio até o primeiro acesso), é secretaria |
| TokenAcesso | usuário, código (guardado com hash), finalidade (primeiro acesso ou recuperação), validade, usado em |
| Curso | id, nome, descrição, frequência mínima (%), ativo |
| PreRequisito | curso, curso exigido |
| Turma | id, curso, professor, semestre (1 ou 2), ano, situação (aberta ou encerrada), data de conclusão |
| Matricula | id, turma, pessoa, data, situação (cursando, concluído, desistente) |
| Aula | id, turma, data |
| Presenca | aula, matrícula, presente |
| Conteudo | id, turma, título, tipo (texto, arquivo, vídeo, exercício), texto ou link, arquivo |
| Arquivo | id, nome original, tipo, tamanho, chave no armazenamento |
| Recado | id, turma, autor, título, mensagem, data |
| EnvioEmail | recado, matrícula, situação, data |
| RegistroAlteracao | usuário, ação, registro afetado, data (exigência da LGPD) |

## Regras

- Uma turma é única por curso, semestre e ano. O nome exibido é montado a partir deles: "Semestre 1/2027".
- Cada turma tem um único professor. O mesmo professor pode conduzir várias turmas.
- Um aluno tem no máximo uma matrícula por turma.
- A mesma pessoa pode ser professor em uma turma e aluno em outra, sem cadastro duplicado.
- Nenhuma senha é enviada por e-mail. O link de primeiro acesso ou recuperação vale uma única vez e expira.
- Frequência = presenças ÷ aulas registradas na turma.
- Certificado: liberado quando a turma está encerrada e a frequência é igual ou maior que a mínima do curso. O PDF é gerado na hora, sem tabela própria.
- Copiar conteúdo cria novos registros em Conteudo que apontam para o mesmo Arquivo. O arquivo só é apagado quando nenhum conteúdo o utiliza.
- Lista de presença: leitura e alteração pelo professor da turma e pela secretaria. Toda alteração fica em RegistroAlteracao.
- O aluno vê apenas a própria frequência.
