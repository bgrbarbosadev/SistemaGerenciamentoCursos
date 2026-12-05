export type Papel = 'aluno' | 'professor';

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
  dataNascimento: Date | null;
  responsavelNome: string | null;
  responsavelContato: string | null;
  consentimentoEm: Date | null;
  ehAluno: boolean;
  ehProfessor: boolean;
  ativo: boolean;
}
