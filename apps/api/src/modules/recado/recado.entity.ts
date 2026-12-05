export interface Recado {
  id: string;
  turmaId: string;
  autorNome: string;
  titulo: string;
  mensagem: string;
  data: Date;
  envios: { matriculaId: string; situacao: 'PENDENTE' | 'ENVIADO' | 'FALHOU' }[];
}
