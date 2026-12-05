/**
 * Texto FICTÍCIO das apostilas de demonstração: 12 lições por curso.
 * Cada lição: título, texto bíblico (apenas a referência), ideia central, três pontos e um desafio.
 */
export type Licao = [titulo: string, referencia: string, ideia: string, pontos: [string, string, string], desafio: string];

export interface MaterialDoCurso {
  curso: string;
  apresentacao: string;
  videos: [titulo: string, busca: string][];
  licoes: Licao[];
}

export const MATERIAIS: MaterialDoCurso[] = [
  {
    curso: 'Intercessão',
    apresentacao: 'Este curso prepara intercessores que oram com perseverança, fundamento bíblico e amor pelas pessoas.',
    videos: [
      ['O que é intercessão', 'o que é intercessão estudo bíblico'],
      ['A oração do Pai Nosso', 'estudo oração do Pai Nosso'],
      ['Jejum e oração', 'jejum e oração ensino cristão'],
      ['Ministério de intercessão na igreja', 'ministério de intercessão na igreja local'],
    ],
    licoes: [
      ['O chamado à intercessão', '1 Timóteo 2.1-4', 'Interceder é colocar-se diante de Deus em favor de outros.', ['Um pedido da igreja: a oração por todos faz parte da vida comunitária.', 'Um coração voltado ao próximo: quem intercede carrega nomes e histórias.', 'Um propósito claro: oramos para que as pessoas conheçam a verdade.'], 'Faça uma lista de cinco pessoas e ore por elas todos os dias.'],
      ['Jesus, nosso intercessor', 'Hebreus 7.23-28', 'Toda intercessão cristã se apoia na obra de Cristo.', ['Acesso aberto: chegamos ao Pai por meio do Filho.', 'Constância: Cristo não deixa de interceder pelos seus.', 'Humildade: não confiamos na força das nossas palavras.'], 'Agradeça por alguém que já orou por você.'],
      ['A oração modelo', 'Mateus 6.5-15', 'O Pai Nosso ensina a ordem e o espírito da oração.', ['Adoração primeiro: o nome de Deus vem antes dos pedidos.', 'Dependência diária: pedimos o pão de cada dia.', 'Perdão: orar exige reconciliar-se.'], 'Ore o Pai Nosso devagar, ampliando cada frase.'],
      ['Intercessores na Bíblia', 'Gênesis 18.22-33', 'A história do povo de Deus é marcada por quem se colocou na brecha.', ['Abraão: ousadia com reverência.', 'Moisés: amor pelo povo mesmo na rebeldia.', 'Ana: sinceridade na dor.'], 'Leia a história de um intercessor bíblico e anote o que aprendeu.'],
      ['O Espírito e a oração', 'Romanos 8.26-27', 'O Espírito Santo nos ajuda quando não sabemos como orar.', ['Fraqueza reconhecida: não precisamos fingir força.', 'Direção: o Espírito alinha nossos pedidos à vontade de Deus.', 'Descanso: oramos sem desespero.'], 'Reserve dez minutos de silêncio antes de orar.'],
      ['Jejum com propósito', 'Isaías 58.6-12', 'O jejum agradável a Deus caminha junto da justiça e da misericórdia.', ['Motivação: jejuar não é exibir devoção.', 'Prática: o jejum deve respeitar a saúde de cada um.', 'Fruto: quem jejua se torna mais generoso.'], 'Escolha um período de abstinência de telas e use o tempo em oração.'],
      ['Perseverança', 'Lucas 18.1-8', 'Jesus ensina a orar sempre e nunca desanimar.', ['Tempo: respostas podem demorar.', 'Registro: um diário ajuda a lembrar os cuidados de Deus.', 'Companhia: perseveramos melhor em grupo.'], 'Retome um pedido que você abandonou.'],
      ['Oração pela família', 'Josué 24.14-15', 'O lar é o primeiro campo da intercessão.', ['Presença: ore com os de casa, não só por eles.', 'Paciência: mudanças acontecem aos poucos.', 'Exemplo: a vida confirma a oração.'], 'Proponha um momento breve de oração em família.'],
      ['Oração pela cidade', 'Jeremias 29.4-7', 'O povo de Deus busca o bem do lugar onde vive.', ['Autoridades: oramos por quem decide.', 'Necessidades: conhecer o bairro orienta a oração.', 'Ação: a oração abre caminho ao serviço.'], 'Caminhe pelo seu bairro orando pelas famílias.'],
      ['Batalha espiritual com equilíbrio', 'Efésios 6.10-20', 'Firmamo-nos na armadura de Deus, sem medo e sem exageros.', ['Firmeza: a vitória vem do Senhor.', 'Palavra: a verdade protege a mente.', 'Vigilância: oramos em todo tempo.'], 'Memorize um versículo sobre firmeza.'],
      ['Ética do intercessor', 'Provérbios 11.12-13', 'Quem intercede guarda com respeito o que ouve.', ['Sigilo: pedidos não viram comentário.', 'Cuidado: ninguém é exposto em nome da oração.', 'Encaminhamento: situações de risco pedem ajuda pastoral.'], 'Reveja com o grupo as regras de sigilo.'],
      ['Organizando o ministério', 'Atos 12.5-17', 'Uma igreja que ora se organiza para não deixar ninguém sem cobertura.', ['Escalas: horários definidos sustentam a constância.', 'Comunicação: pedidos chegam por um canal seguro.', 'Gratidão: testemunhos são partilhados com autorização.'], 'Desenhe uma escala semanal de oração para o seu grupo.'],
    ],
  },
  {
    curso: 'Bíblia',
    apresentacao: 'Uma visão geral das Escrituras, com métodos simples para ler, compreender e praticar.',
    videos: [
      ['Panorama do Antigo Testamento', 'panorama do Antigo Testamento'],
      ['Panorama do Novo Testamento', 'panorama do Novo Testamento'],
      ['Como estudar a Bíblia', 'como estudar a Bíblia método para iniciantes'],
      ['Os quatro evangelhos', 'introdução aos quatro evangelhos'],
    ],
    licoes: [
      ['A Bíblia, Palavra de Deus', '2 Timóteo 3.14-17', 'As Escrituras ensinam, corrigem e preparam para toda boa obra.', ['Origem: cremos que Deus falou por meio de pessoas.', 'Unidade: muitos livros, uma só história.', 'Propósito: transformar a vida.'], 'Escolha um horário fixo de leitura nesta semana.'],
      ['Como a Bíblia se organiza', 'Lucas 24.44-47', 'Conhecer a estrutura ajuda a localizar e relacionar os textos.', ['Antigo Testamento: lei, história, poesia e profetas.', 'Novo Testamento: evangelhos, Atos, cartas e Apocalipse.', 'Cristo ao centro: toda a Escritura aponta para ele.'], 'Pratique localizar dez referências.'],
      ['Criação e queda', 'Gênesis 1.26-31', 'A história começa com um mundo bom e uma ruptura que pede redenção.', ['Dignidade: o ser humano reflete a imagem de Deus.', 'Responsabilidade: cuidamos da criação.', 'Esperança: já no início há promessa.'], 'Leia Gênesis 1 a 3 e anote perguntas.'],
      ['Os patriarcas', 'Gênesis 12.1-9', 'Deus chama uma família para abençoar todas as famílias.', ['Promessa: terra, descendência e bênção.', 'Fé: Abraão parte sem ver o caminho inteiro.', 'Graça: Deus age apesar das falhas.'], 'Faça uma linha do tempo de Abraão a José.'],
      ['Êxodo e aliança', 'Êxodo 19.1-8', 'O Deus que liberta também ensina o seu povo a viver.', ['Libertação: a salvação vem antes da lei.', 'Aliança: pertencer traz compromisso.', 'Adoração: Deus deseja habitar no meio do povo.'], 'Escreva os dez mandamentos com suas palavras.'],
      ['Reis e profetas', '2 Samuel 7.8-16', 'Entre altos e baixos, Deus mantém sua promessa e chama ao arrependimento.', ['Liderança: o rei devia servir à justiça.', 'Denúncia: os profetas defendem os fracos.', 'Futuro: anuncia-se um rei fiel.'], 'Leia um profeta menor inteiro.'],
      ['Poesia e sabedoria', 'Salmo 1', 'Os livros poéticos ensinam a orar e a decidir bem.', ['Sinceridade: os salmos acolhem toda emoção.', 'Imagens: a poesia fala por comparações.', 'Prática: sabedoria é temor do Senhor no dia a dia.'], 'Leia um provérbio por dia.'],
      ['A vida de Jesus', 'Marcos 1.14-20', 'Jesus anuncia o Reino e chama discípulos.', ['Palavra: ensina com autoridade.', 'Obras: cura e acolhe.', 'Convite: seguir implica mudar.'], 'Leia o evangelho de Marcos nesta semana.'],
      ['Cruz e ressurreição', '1 Coríntios 15.1-11', 'No centro da fé está a morte e a ressurreição de Cristo.', ['Perdão: a cruz trata o pecado.', 'Vida: a ressurreição abre um novo começo.', 'Testemunho: a notícia deve ser transmitida.'], 'Conte a alguém o que a ressurreição significa para você.'],
      ['A igreja em Atos', 'Atos 2.42-47', 'A primeira comunidade persevera no ensino, na comunhão e na oração.', ['Ensino: a doutrina orienta.', 'Partilha: ninguém caminha sozinho.', 'Missão: o evangelho cruza fronteiras.'], 'Compare Atos 2 com a vida do seu grupo.'],
      ['Lendo as cartas', 'Colossenses 4.15-16', 'Cada carta responde a uma situação concreta.', ['Contexto: quem escreve, a quem e por quê.', 'Argumento: acompanhe a ideia do começo ao fim.', 'Aplicação: o princípio antes da regra.'], 'Leia Filipenses de uma vez só.'],
      ['Esperança final', 'Apocalipse 21.1-7', 'A história termina com Deus renovando todas as coisas.', ['Consolo: o livro fortalece quem sofre.', 'Símbolos: pedem leitura cuidadosa.', 'Fidelidade: a esperança sustenta a perseverança.'], 'Escreva uma oração de esperança.'],
    ],
  },
  {
    curso: 'Diaconato',
    apresentacao: 'Formação para servir com humildade, organização e cuidado com as pessoas e a casa de Deus.',
    videos: [
      ['O ministério do diácono', 'ministério do diácono estudo bíblico'],
      ['Servir como Jesus serviu', 'liderança servidora Jesus lava os pés ensino'],
      ['Ação social cristã', 'diaconia e ação social na igreja'],
      ['Recepção e acolhimento', 'ministério de recepção e acolhimento na igreja'],
    ],
    licoes: [
      ['O que significa diaconia', 'Marcos 10.42-45', 'Diaconia é serviço, à maneira de quem veio para servir.', ['Identidade: servir é vocação, não degrau.', 'Modelo: Jesus inverte a lógica do poder.', 'Alegria: o serviço é resposta à graça.'], 'Realize um serviço sem que ninguém peça.'],
      ['Os sete de Atos', 'Atos 6.1-7', 'A igreja separa pessoas íntegras para cuidar de necessidades reais.', ['Escuta: a queixa é levada a sério.', 'Critérios: boa reputação, sabedoria e fé.', 'Fruto: o cuidado fortalece a missão.'], 'Identifique uma necessidade pouco percebida.'],
      ['Qualificações', '1 Timóteo 3.8-13', 'O caráter vem antes da tarefa.', ['Integridade: palavra confiável.', 'Domínio próprio: equilíbrio nos hábitos.', 'Família: coerência dentro de casa.'], 'Peça a alguém de confiança uma avaliação sincera.'],
      ['Mordomia', '1 Pedro 4.10-11', 'Administramos dons e recursos que pertencem a Deus.', ['Dons: cada um recebeu para servir.', 'Recursos: transparência é indispensável.', 'Tempo: compromissos assumidos são cumpridos.'], 'Faça um inventário dos seus dons.'],
      ['Cuidado com os necessitados', 'Tiago 2.14-17', 'A fé se mostra em obras concretas.', ['Dignidade: ajudar sem humilhar.', 'Critério: conhecer a situação antes de agir.', 'Continuidade: acompanhar além da entrega.'], 'Participe de uma visita de assistência.'],
      ['Visitação', 'Mateus 25.34-40', 'Visitar é levar presença.', ['Preparo: combinar horário e companhia.', 'Escuta: falar menos e ouvir mais.', 'Limites: respeitar a casa e o sigilo.'], 'Telefone para alguém que está ausente.'],
      ['Acolhimento no culto', 'Romanos 15.5-7', 'Acolher é refletir o modo como Cristo nos recebeu.', ['Atenção: o visitante é percebido.', 'Acessibilidade: ajudar idosos e pessoas com deficiência.', 'Gentileza: tom de voz também ensina.'], 'Apresente-se a quem você não conhece.'],
      ['Ceia e ordem do culto', '1 Coríntios 11.23-29', 'O preparo cuidadoso favorece a reverência.', ['Antecedência: tudo é conferido antes.', 'Equipe: funções distribuídas.', 'Discrição: servir sem chamar atenção.'], 'Elabore uma lista de conferência.'],
      ['Zelo pelo templo', 'Neemias 10.35-39', 'Cuidar do espaço é cuidar das pessoas que o usam.', ['Segurança: saídas livres e atenção a riscos.', 'Manutenção: pequenos reparos evitam grandes.', 'Colaboração: todos participam.'], 'Anote três melhorias possíveis no espaço.'],
      ['Primeiros cuidados e prevenção', 'Lucas 10.30-37', 'O bom próximo percebe, aproxima-se e providencia socorro.', ['Calma: avaliar antes de agir.', 'Emergência: acionar o serviço de saúde (192).', 'Capacitação: buscar curso de primeiros socorros.'], 'Saiba onde fica o kit de primeiros socorros.'],
      ['Trabalho em equipe', 'Êxodo 18.17-23', 'Dividir a carga protege quem serve e quem é servido.', ['Delegação: confiar tarefas.', 'Reuniões: objetivas e com registro.', 'Conflitos: tratados cedo e com respeito.'], 'Ensine uma tarefa sua a outra pessoa.'],
      ['Perseverança no serviço', 'Gálatas 6.9-10', 'Não nos cansamos de fazer o bem.', ['Descanso: pausas fazem parte.', 'Motivação: servimos ao Senhor.', 'Legado: formar novos servos.'], 'Escreva seu compromisso de serviço.'],
    ],
  },
  {
    curso: 'Escola de Líderes',
    apresentacao: 'Princípios para liderar pessoas e pequenos grupos com caráter, visão e cuidado pastoral.',
    videos: [
      ['Liderança servidora', 'liderança cristã servidora'],
      ['Como conduzir uma célula', 'como conduzir uma célula na igreja'],
      ['Discipulado na prática', 'discipulado cristão na prática'],
      ['Gestão de conflitos', 'resolução de conflitos na liderança cristã'],
    ],
    licoes: [
      ['O líder segundo Deus', '1 Samuel 16.6-13', 'Deus olha o coração.', ['Chamado: liderar começa por seguir.', 'Caráter: a vida privada sustenta a pública.', 'Dependência: ninguém lidera só com talento.'], 'Anote duas áreas do caráter a desenvolver.'],
      ['Servir para liderar', 'João 13.1-17', 'A toalha e a bacia definem a autoridade cristã.', ['Exemplo: faça antes de pedir.', 'Humildade: reconhecer erros.', 'Amor: pessoas antes de resultados.'], 'Sirva sua equipe em uma tarefa simples.'],
      ['Visão e planejamento', 'Neemias 2.11-18', 'Boas intenções pedem observação, plano e convite.', ['Diagnóstico: ver de perto.', 'Metas: poucas e claras.', 'Mobilização: cada um sabe sua parte.'], 'Escreva uma meta para três meses.'],
      ['Comunicação', 'Tiago 1.19-21', 'Líderes ouvem prontamente e falam com cuidado.', ['Escuta: perguntar antes de responder.', 'Clareza: mensagens curtas e completas.', 'Tempo: o momento certo importa.'], 'Pratique resumir o que ouviu antes de opinar.'],
      ['Discipulado', 'Mateus 28.18-20', 'Formar discípulos é acompanhar vidas.', ['Relacionamento: caminhar junto.', 'Ensino: obedecer ao que Jesus ordenou.', 'Multiplicação: discípulos formam discípulos.'], 'Convide alguém para um estudo a dois.'],
      ['Pequenos grupos', 'Atos 20.20', 'A casa é lugar de cuidado e crescimento.', ['Roteiro: acolhimento, palavra, oração.', 'Participação: todos têm voz.', 'Cuidado: acompanhar quem falta.'], 'Prepare um roteiro de uma hora.'],
      ['Delegação', 'Êxodo 18.13-27', 'Quem tenta fazer tudo sozinho esgota a si e ao povo.', ['Seleção: pessoas capazes e íntegras.', 'Confiança: autoridade junto da tarefa.', 'Acompanhamento: apoiar sem sufocar.'], 'Delegue uma responsabilidade real.'],
      ['Conflitos', 'Mateus 18.15-17', 'A reconciliação segue um caminho respeitoso.', ['Em particular: primeiro a conversa direta.', 'Com apoio: testemunhas quando necessário.', 'Objetivo: ganhar o irmão.'], 'Procure alguém com quem precisa conversar.'],
      ['Cuidado pastoral', '1 Pedro 5.1-4', 'Pastorear é cuidar sem dominar.', ['Voluntariedade: servir de boa vontade.', 'Limites: encaminhar o que exige especialista.', 'Sigilo: confiança se preserva.'], 'Liste quem do seu grupo precisa de atenção.'],
      ['Saúde do líder', 'Marcos 6.30-32', 'Jesus convida os discípulos a descansar.', ['Rotina: sono, família e devoção.', 'Apoio: todo líder precisa ser cuidado.', 'Sinais: cansaço persistente pede ajuda.'], 'Marque um período de descanso.'],
      ['Finanças e transparência', '2 Coríntios 8.20-21', 'Agir corretamente diante de Deus e das pessoas.', ['Registro: toda entrada e saída.', 'Dupla conferência: nunca uma pessoa só.', 'Prestação de contas: regular e clara.'], 'Revise como seu grupo registra valores.'],
      ['Formando sucessores', '2 Timóteo 2.1-2', 'A liderança fiel prepara quem virá.', ['Identificar: observar disponibilidade.', 'Preparar: ensinar fazendo junto.', 'Entregar: dar espaço e abençoar.'], 'Escolha alguém para acompanhar neste semestre.'],
    ],
  },
  {
    curso: 'Adoração',
    apresentacao: 'Fundamentos bíblicos da adoração e orientações práticas para o ministério de louvor.',
    videos: [
      ['O que é adoração', 'o que é adoração bíblica'],
      ['Salmos: o livro de louvor', 'estudo sobre os Salmos louvor'],
      ['Ministério de louvor', 'ministério de louvor na igreja ensino'],
      ['Técnica vocal para iniciantes', 'técnica vocal para iniciantes aquecimento'],
    ],
    licoes: [
      ['Adoração em espírito e verdade', 'João 4.19-24', 'Adorar vai além de lugar e estilo.', ['Espírito: envolve o íntimo.', 'Verdade: nasce do que Deus revelou.', 'Vida: continua depois do culto.'], 'Separe um momento de adoração sem pedidos.'],
      ['Culto como vida', 'Romanos 12.1-2', 'Oferecemos a nós mesmos.', ['Entrega: o dia inteiro pertence a Deus.', 'Mente renovada: pensamos de modo novo.', 'Discernimento: buscamos sua vontade.'], 'Consagre a Deus uma tarefa comum.'],
      ['Os salmos', 'Salmo 150', 'O saltério é uma escola de louvor.', ['Variedade: alegria, lamento e gratidão.', 'Memória: cantar o que Deus fez.', 'Comunidade: louvor em conjunto.'], 'Ore um salmo em voz alta.'],
      ['Davi, o adorador', '2 Samuel 6.12-15', 'Alegria e reverência caminham juntas.', ['Prioridade: a presença de Deus no centro.', 'Sinceridade: sem encenação.', 'Aprendizado: o zelo também corrige.'], 'Escreva um cântico ou poema de gratidão.'],
      ['Música na igreja', 'Colossenses 3.16-17', 'Cantamos para ensinar e edificar.', ['Conteúdo: letras fiéis.', 'Participação: a congregação precisa conseguir cantar.', 'Gratidão: o tom do coração.'], 'Analise a letra de um cântico à luz da Bíblia.'],
      ['Caráter do ministro', 'Salmo 24.3-6', 'Mãos limpas e coração puro.', ['Coerência: palco e vida combinam.', 'Humildade: o foco não é o músico.', 'Disciplina: devoção diária.'], 'Faça um exame sincero das motivações.'],
      ['Ensaios', '1 Crônicas 25.6-8', 'Excelência se constrói com preparo.', ['Pontualidade: respeito pela equipe.', 'Estudo: chegar com a parte aprendida.', 'Objetivo: ensaiar também as transições.'], 'Estude uma música antes do ensaio.'],
      ['Cuidado com a voz', 'Salmo 33.1-3', 'Tocar e cantar bem inclui cuidar do corpo.', ['Aquecimento: antes de cada uso intenso.', 'Hidratação: água ao longo do dia.', 'Atenção: rouquidão persistente pede um profissional.'], 'Pratique um aquecimento vocal de cinco minutos.'],
      ['Som e volume', '1 Coríntios 14.26-40', 'Tudo seja feito para edificação e com ordem.', ['Equilíbrio: a voz precisa ser entendida.', 'Saúde: volume que não fere a audição.', 'Parceria: músicos e operadores conversam.'], 'Combine sinais simples com a equipe de som.'],
      ['Escolha do repertório', 'Efésios 5.18-20', 'O repertório conduz a comunidade na Palavra.', ['Tema: dialoga com a mensagem.', 'Tom: confortável para a maioria.', 'Renovação: novos cânticos aos poucos.'], 'Monte uma sequência de três cânticos.'],
      ['Direitos autorais', 'Romanos 13.7', 'Dar a cada um o que lhe é devido.', ['Autoria: citar quem compôs.', 'Cópias: evitar material não autorizado.', 'Licenças: verificar para projeção e transmissão.'], 'Confira a origem das partituras usadas.'],
      ['Unidade na equipe', 'Salmo 133', 'A unidade é parte da adoração.', ['Perdão: resolver mágoas.', 'Revezamento: todos têm descanso.', 'Oração: o grupo ora junto.'], 'Encoraje um colega de ministério.'],
    ],
  },
  {
    curso: 'Iniciação Ministerial',
    apresentacao: 'Os primeiros passos para quem deseja descobrir seus dons e começar a servir.',
    videos: [
      ['Descobrindo seus dons', 'como descobrir os dons espirituais estudo'],
      ['Chamado e vocação', 'chamado e vocação cristã'],
      ['Membros do corpo de Cristo', 'corpo de Cristo 1 Coríntios 12 estudo'],
      ['Primeiros passos no ministério', 'começando a servir no ministério da igreja'],
    ],
    licoes: [
      ['Salvos para servir', 'Efésios 2.8-10', 'Somos salvos pela graça e criados para boas obras.', ['Graça: o ponto de partida.', 'Propósito: há obras preparadas.', 'Resposta: servir é gratidão.'], 'Escreva sua história de fé em uma página.'],
      ['O corpo de Cristo', '1 Coríntios 12.12-27', 'Cada membro importa.', ['Diversidade: funções diferentes.', 'Necessidade mútua: ninguém é dispensável.', 'Cuidado: se um sofre, todos sentem.'], 'Agradeça a alguém cujo serviço é pouco visto.'],
      ['Dons espirituais', 'Romanos 12.3-8', 'Os dons são para edificar.', ['Humildade: avaliar-se com equilíbrio.', 'Prática: o dom aparece ao servir.', 'Confirmação: a comunidade ajuda a reconhecer.'], 'Experimente servir em uma área nova.'],
      ['Chamado', 'Isaías 6.1-8', 'Diante de Deus, respondemos com disponibilidade.', ['Visão: reconhecer quem Deus é.', 'Purificação: ele prepara quem chama.', 'Envio: eis-me aqui.'], 'Ore pedindo direção sobre onde servir.'],
      ['Vida devocional', 'Marcos 1.35-39', 'O serviço brota da comunhão.', ['Palavra: alimento diário.', 'Oração: conversa constante.', 'Silêncio: espaço para ouvir.'], 'Mantenha um diário devocional por uma semana.'],
      ['Compromisso com a igreja', 'Hebreus 10.23-25', 'Perseveramos juntos.', ['Presença: estar para encorajar.', 'Contribuição: tempo, dons e recursos.', 'Pertencimento: caminhar em um grupo.'], 'Participe de um grupo de comunhão.'],
      ['Valores cristãos', 'Mateus 22.36-40', 'Piedade pessoal e misericórdia caminham juntas.', ['Amor a Deus: devoção e culto.', 'Amor ao próximo: obras de misericórdia.', 'Disciplina: o bem praticado com método.'], 'Planeje um ato de misericórdia.'],
      ['Autoridade e submissão', 'Hebreus 13.7 e 17', 'Cooperar com a liderança favorece a missão.', ['Respeito: ouvir orientações.', 'Diálogo: discordar com lealdade.', 'Responsabilidade: líderes prestam contas.'], 'Ore por quem lidera você.'],
      ['Ética no ministério', '1 Pedro 2.11-12', 'A conduta testemunha.', ['Verdade: evitar boatos.', 'Proteção: cuidado redobrado com menores.', 'Redes sociais: o que se publica também fala.'], 'Revise o que compartilhou recentemente.'],
      ['Evangelização', 'Atos 1.6-8', 'Testemunhar é parte do chamado.', ['Poder: o Espírito capacita.', 'Proximidade: começa onde estamos.', 'Respeito: convidar sem constranger.'], 'Convide alguém para uma programação da igreja.'],
      ['Equipe e cooperação', 'Eclesiastes 4.9-12', 'Melhor serem dois do que um.', ['Apoio: levantar quem cai.', 'Combinados: acordos claros.', 'Celebração: reconhecer o trabalho.'], 'Proponha uma ação em dupla.'],
      ['Próximos passos', 'Filipenses 3.12-14', 'A formação continua.', ['Memória: reconhecer o caminho feito.', 'Plano: escolher uma área de serviço.', 'Acompanhamento: ter um mentor.'], 'Converse com a coordenação sobre onde servir.'],
    ],
  },
];
