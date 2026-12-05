export interface Curso {
  id: string;
  nome: string;
  descricao: string | null;
  frequenciaMinima: number;
  ativo: boolean;
  preRequisitoIds: string[];
}
