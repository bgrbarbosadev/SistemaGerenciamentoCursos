export interface Papel {
  rota: 'alunos' | 'professores';
  um: string;
  varios: string;
}
export const ALUNOS: Papel = { rota: 'alunos', um: 'aluno', varios: 'Alunos' };
export const PROFESSORES: Papel = { rota: 'professores', um: 'professor', varios: 'Professores' };
