# Gestão de Cursos, Escola de Capacitação Ministerial: requisitos não funcionais

## Contexto
Sistema novo para gerir os cursos da Escola de Capacitação Ministerial. Este documento define arquitetura, hospedagem e requisitos não funcionais. Os requisitos funcionais serão tratados na próxima etapa.

## Premissas confirmadas
- Monólito full-stack em TypeScript
- Custo zero (planos gratuitos)
- Acesso de qualquer lugar, inclusive pelo celular
- Até cerca de 200 alunos
- Nuvem primeiro, com possibilidade de migrar para o computador da igreja
- Armazenar dados cadastrais, apostilas, documentos, certificados em PDF e videoaulas

## Arquitetura
| Camada | Escolha |
|---|---|
| Servidor | NestJS + TypeScript, monólito modular ([arquitetura](arquitetura-modular.md)) |
| Telas | React com Vite |
| Interface | Tailwind CSS + shadcn/ui, responsiva |
| Celular | Aplicativo web instalável (PWA), sem lojas de aplicativos |
| Banco | Prisma. SQLite no desenvolvimento; produção a definir (provavelmente PostgreSQL) |
| Login | Módulo security próprio, com perfis secretaria, professor e aluno |
| Arquivos | Interface única de armazenamento compatível com S3 |
| Certificados | PDF gerado sob demanda (não ocupa armazenamento) |
| Videoaulas | YouTube "não listado", incorporado; o sistema guarda só o link |

Código organizado por domínio (alunos, cursos, turmas, matrículas, materiais, certificados), com as regras separadas das telas.

## Hospedagem
**Fase 1, nuvem gratuita**
- Aplicação: Vercel Hobby
- Banco: a definir (candidato: Neon, PostgreSQL)
- Arquivos: Cloudflare R2, com envio direto do navegador por URL assinada
- Código e testes automáticos: GitHub (repositório privado)

**Fase 2, opcional: computador da igreja**
- Docker Compose com aplicação, PostgreSQL e MinIO (ou outro serviço compatível com S3)
- Cloudflare Tunnel para acesso externo (requer domínio próprio)
- Requer computador sempre ligado, nobreak, internet estável e um responsável pela manutenção

**Regra de portabilidade:** não usar recursos exclusivos de um fornecedor; toda configuração por variáveis de ambiente.

## Requisitos não funcionais
| Tema | Requisito |
|---|---|
| Capacidade | 200 alunos, cerca de 50 acessos simultâneos |
| Desempenho | Páginas comuns em até 3 s no 4G; tolera alguns segundos no primeiro acesso após inatividade |
| Disponibilidade | Melhor esforço, sem garantia contratual (planos gratuitos) |
| Segurança | HTTPS, senhas com hash, autorização por perfil no servidor, limite de tentativas de login, arquivos privados |
| LGPD | Vínculo religioso é dado pessoal sensível: consentimento, coleta mínima, exclusão a pedido, registro de quem alterou o quê. Há alunos menores: exigir consentimento do responsável |
| Backup | Cópia diária do banco e dos arquivos, criptografada, guardada no computador da igreja; teste de restauração a cada 3 meses; perda máxima aceita de 24 h |
| Usabilidade | Português do Brasil, celular em primeiro lugar, contraste e fonte legíveis |
| Manutenção | TypeScript estrito, lint, testes (Vitest e Playwright), README de instalação |

## Riscos e limites
- **Vercel Hobby é só para uso não comercial.** Os cursos são gratuitos, o que é compatível com essa restrição. Se isso mudar, rever a hospedagem. Os termos também preveem uso de conteúdo de contas Hobby para treinar IA, o que precisa ser avaliado à luz da LGPD.
- **Cotas:** Neon, 0,5 a 1 GB (as fontes divergem); R2, 10 GB. Suficiente para dados e PDFs, não para vídeos.
- **R2** pode pedir cartão na ativação e cobra o excedente: configurar alerta e limitar o tamanho dos uploads.
- **YouTube não listado** não é privado: quem tiver o link assiste.
- **Domínio e e-mail:** é possível começar com o endereço `*.vercel.app`. Um domínio próprio (custo anual) melhora o envio de e-mails e é necessário para o túnel.

## Pendências
1. Quem será o responsável técnico e pelos backups?
2. Especificações e sistema operacional do computador da igreja
3. Haverá domínio próprio?
4. Qual serviço gratuito de envio de e-mail usar (conferir o limite diário)?

## Roteiro
1. Requisitos não funcionais (este documento)
2. Requisitos funcionais: perfis, cursos, turmas, matrículas, frequência, notas, materiais, certificados (sem controle financeiro: cursos gratuitos)
3. Modelo de dados e protótipo das telas
4. Estrutura do projeto, login e primeira publicação
5. Módulos em entregas curtas, seguidos de backup e piloto com uma turma

## Verificação
- Nesta etapa: revisar este documento, responder às pendências e conferir limites e termos nas páginas oficiais de Vercel, Neon e Cloudflare.
- Na implementação: testes automáticos, publicação de teste acessada pelo celular, restauração de um backup e subida completa com `docker compose up` em máquina limpa.
