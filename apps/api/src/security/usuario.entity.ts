export type Perfil = 'SECRETARIA' | 'PROFESSOR' | 'ALUNO';

export interface UsuarioAutenticado {
  id: string;
  pessoaId: string;
  nome: string;
  email: string;
  perfis: Perfil[];
  /** Está com senha provisória e precisa criar a própria antes de usar o sistema. */
  trocarSenha: boolean;
}
