export interface Pessoa {
  id: string;
  nomeCompleto: string;
  email: string;
  telefone: string;
  telefoneWhatsapp: boolean;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  cep: string | null;
  ministerio: string | null;
  dataNascimento: string | null;
  responsavelNome: string | null;
  responsavelContato: string | null;
  consentimento: boolean;
  menor: boolean;
  ativo: boolean;
}

export interface Curso {
  id: string;
  nome: string;
  descricao: string | null;
  frequenciaMinima: number;
  ativo: boolean;
  preRequisitoIds: string[];
}

export interface Turma {
  id: string;
  nome: string;
  cursoId: string;
  cursoNome: string;
  professorId: string;
  professorNome: string;
  semestre: number;
  ano: number;
  situacao: 'ABERTA' | 'ENCERRADA';
}

export interface Matricula {
  id: string;
  turmaId: string;
  pessoaId: string;
  situacao: 'CURSANDO' | 'CONCLUIDO' | 'DESISTENTE';
  alunoNome: string;
  alunoEmail: string;
  alunoTelefone: string;
  alunoWhatsapp: boolean;
  acessoPendente: boolean;
}

export type TipoConteudo = 'TEXTO' | 'ARQUIVO' | 'VIDEO' | 'EXERCICIO';

export interface Conteudo {
  id: string;
  titulo: string;
  tipo: TipoConteudo;
  texto: string | null;
  link: string | null;
  arquivo: { nome: string; tamanho: number } | null;
}

export interface Contato {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  whatsapp: boolean;
  situacao: Matricula['situacao'];
}

export interface ListaPresenca {
  frequenciaMinima: number;
  editavel: boolean;
  /** Preenchida somente na turma encerrada. */
  dataConclusao: string | null;
  aulas: { data: string; presentes: string[] }[];
  alunos: {
    matriculaId: string;
    nome: string;
    situacao: Matricula['situacao'];
    presencas: number;
    percentual: number;
    atingiuMinimo: boolean;
  }[];
}

export interface MinhaFrequencia {
  matriculaId: string;
  presencas: number;
  percentual: number;
  frequenciaMinima: number;
  certificadoDisponivel: boolean;
  aulas: { data: string; presente: boolean }[];
}

export interface Certificado {
  matriculaId: string;
  nomeAluno: string;
  nomeCurso: string;
  turma: string;
  dataConclusao: string;
}

export interface Recado {
  id: string;
  turmaId: string;
  autorNome: string;
  titulo: string;
  mensagem: string;
  data: string;
  emails?: { total: number; enviados: number; pendentes: number };
}

export interface Indicadores {
  cursos: number;
  turmas: number;
  aulas: number;
  alunosMatriculados: number;
  frequenciaMedia: number | null;
  porCurso: { id: string; nome: string; matriculados: number; frequencia: number | null; frequenciaMinima: number }[];
}
