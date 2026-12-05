# Gestão de Cursos: arquitetura modular

Status: aprovada. O código fica em `apps/api/src` e as telas em `apps/web`.

## Organização

```
src/
├── commons/              erros, paginação, validadores, utilitários, e-mail, armazenamento
├── config/               variáveis de ambiente, banco de dados, parâmetros
├── security/             login, primeiro acesso, recuperação, perfis e permissões
└── modules/
    ├── pessoa/           dados comuns de alunos e professores
    ├── aluno/
    ├── professor/
    ├── curso/            inclui pré-requisitos
    ├── turma/
    ├── matricula/
    ├── presenca/         aulas e presenças
    ├── conteudo/         pasta da turma e arquivos
    ├── recado/           e-mail e WhatsApp
    └── certificado/
```

## Estrutura de cada módulo

```
modules/curso/
├── curso.entity.ts
├── curso.repository.ts
├── curso.service.ts
├── curso.controller.ts
├── curso.module.ts
└── dtos/
    ├── criar-curso.dto.ts
    ├── atualizar-curso.dto.ts
    └── curso-resposta.dto.ts
```

| Camada | Responsabilidade |
|---|---|
| Controller | Recebe a requisição, valida o DTO e verifica a permissão |
| Service | Regras de negócio |
| Repository | Único ponto de acesso ao banco |
| Entity | Representação do objeto de negócio |
| DTOs | Formato dos dados que entram e saem |

## Regras

- Fluxo: controller → service → repository.
- Um módulo usa outro somente pelo service exportado, nunca pelo repository.
- A entity não é devolvida diretamente; a resposta usa um DTO.
- Aluno e professor compartilham o cadastro único do módulo pessoa.
- O certificado é gerado na hora e não tem tabela: o módulo não precisa de entity nem de repository.

## Framework

| Camada | Escolha |
|---|---|
| Servidor | NestJS com TypeScript |
| Banco | Prisma, usado dentro dos repositories. SQLite no desenvolvimento |
| Telas | React com Vite, instalável no celular (PWA) |

O NestJS já organiza o código em módulos, controllers, services e DTOs. O login fica no módulo security.

A confirmar antes da publicação: a Vercel publica aplicações NestJS, mas não foi verificado como publicar as telas no mesmo projeto.
