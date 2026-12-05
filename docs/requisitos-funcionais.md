# Gestão de Cursos, Escola de Capacitação Ministerial: requisitos funcionais

Status: levantamento inicial concluído e revisado. Itens marcados como "proposta" aguardam confirmação.

## Perfis

| Perfil | Papel |
|---|---|
| Secretaria | Gestão geral dos dados |
| Professor | Conduz as turmas pelas quais é responsável |
| Aluno | Acompanha as turmas em que está matriculado |

## Organização

Cada oferta de um curso é uma turma, identificada por semestre e ano, no formato "Semestre 1/2027". Os alunos são matriculados em uma turma.

Exemplo: Curso de Intercessão → turma Semestre 1/2027 → Aluno A e Aluno B.

## Secretaria

- **RF01** Cadastrar e manter alunos.
- **RF02** Cadastrar e manter professores.
- **RF03** Cadastrar e manter cursos.
- **RF04** Cadastrar e manter os materiais de cada turma.
- **RF12** Criar e manter as turmas de cada curso.
- **RF26** Definir o professor de cada turma. Cada turma tem um único professor.
- **RF22** Matricular os alunos. A inscrição é feita presencialmente na secretaria; não há autoinscrição.

## Professor

- **RF05** Acessar a área das suas turmas.
- **RF06** Enviar os materiais utilizados.
- **RF07** Controlar a frequência dos alunos.
- **RF08** Lançar as matérias: conteúdo, exercícios, materiais, vídeos e outros assuntos.
- **RF09** Enviar recados aos alunos da turma por e-mail e WhatsApp.

## Aluno

- **RF10** Acessar o conteúdo das turmas em que está matriculado.
- **RF11** Receber os recados por e-mail e WhatsApp.

## Cadastro de alunos e professores

| Campo | Observação |
|---|---|
| ID | Gerado pelo sistema |
| Nome completo | |
| Telefone | Indicar se tem WhatsApp |
| E-mail | |
| Endereço completo | |
| Ministério | Informar caso participe |
| Data de nascimento | Identifica os menores de idade |
| Responsável (menores de 18 anos) | Nome, contato e registro do consentimento |

## Turmas e conteúdo

- **RF13** Cada matrícula guarda a data e a situação: cursando, concluído ou desistente (proposta).
- **RF14** Frequência, recados e histórico são separados por turma (proposta).
- **RF15** Cada turma tem sua própria pasta de conteúdo, acessível aos alunos daquela turma. O professor e a secretaria a administram.
- **RF16** Copiar o conteúdo de uma turma anterior para uma nova, sem enviar os arquivos de novo (proposta).
- **RF17** Dentro da pasta da turma, conteúdo e exercícios ficam juntos, sem divisão por aula. Os exercícios são apenas para consulta.

## Frequência e certificado

- **RF18** O cadastro do curso define a frequência mínima para certificação.
- **RF19** O professor registra a presença por data de aula, e o sistema calcula o percentual (proposta).
- **RF20** O sistema gera o certificado do aluno que atingir a frequência mínima, com nome completo, nome do curso, turma e data de conclusão.
- **RF21** A secretaria encerra a turma, e isso libera os certificados.
- **RF34** A secretaria pode reabrir uma turma encerrada para corrigir a presença; os certificados ficam indisponíveis até o novo encerramento (proposta).
- **RF32** O certificado liberado fica disponível para o aluno baixar. A secretaria também pode gerá-lo.
- **RF33** O sistema começa com um [modelo genérico de certificado](modelo-certificado.html), a ser substituído pelo modelo definitivo.

## Pré-requisitos e recados

- **RF23** O cadastro do curso permite, opcionalmente, indicar cursos que são pré-requisito.
- **RF24** Na matrícula, o sistema avisa a secretaria se o aluno não concluiu um pré-requisito, e ela decide se matricula (proposta).
- **RF25** Recados por WhatsApp usam envio assistido e gratuito: o sistema prepara a mensagem, e o professor a envia pelo próprio WhatsApp. O e-mail é enviado pelo sistema.

## Regras de acesso

- **RA01** O professor vê e altera apenas as turmas pelas quais é responsável.
- **RA02** O aluno vê apenas o conteúdo das turmas em que está matriculado.
- **RA03** A lista de presença fica disponível para o professor da turma e para a secretaria. O sistema usa o percentual calculado para liberar o certificado.

## Acesso e aplicativo

- **RF27** O login é feito com o e-mail cadastrado e uma senha. Todos, inclusive os menores, têm o próprio e-mail.
- **RF28** Ao ser matriculado, o aluno recebe por e-mail um link para o primeiro acesso, onde define a própria senha.
- **RF29** O usuário pode recuperar o acesso por um link enviado ao e-mail.
- **RF30** O e-mail de matrícula traz também o link e as instruções para instalar o aplicativo no celular (aplicativo web instalável, PWA).
- **RA04** A secretaria pode consultar e alterar a lista de presença.
- **RA05** O aluno vê apenas a própria frequência.
- **RA06** O professor vê telefone e e-mail dos alunos das suas turmas.

## Menores de idade

Menores podem fazer os cursos.

## Fora do escopo

- Controle financeiro: os cursos são gratuitos.
- Autoinscrição de alunos.
- Entrega e correção de exercícios no sistema.
- Envio automático por WhatsApp.
- Publicação do aplicativo na Play Store e na App Store.
- Código de verificação no certificado.

## Estrutura do sistema

O sistema é organizado em módulos, além de commons, config e security. Ver [arquitetura modular](arquitetura-modular.md).
