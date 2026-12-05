import { describe, expect, it } from 'vitest';
import { ehMenor, paraData } from '../src/commons/validadores/datas';
import { criaCiclo } from '../src/modules/curso/pre-requisitos';

describe('idade', () => {
  const hoje = new Date(2027, 2, 10);

  it('deixa de ser menor no dia em que faz 18 anos', () => {
    expect(ehMenor(paraData('2009-03-11'), hoje)).toBe(true);
    expect(ehMenor(paraData('2009-03-10'), hoje)).toBe(false);
  });
});

describe('pré-requisitos', () => {
  const ligacoes = [{ cursoId: 'b', exigidoId: 'a' }, { cursoId: 'c', exigidoId: 'b' }];

  it('recusa ciclo direto, indireto e o próprio curso', () => {
    expect(criaCiclo('a', ['a'], ligacoes)).toBe(true);
    expect(criaCiclo('a', ['b'], ligacoes)).toBe(true);
    expect(criaCiclo('a', ['c'], ligacoes)).toBe(true);
  });

  it('aceita uma cadeia sem retorno', () => {
    expect(criaCiclo('c', ['a', 'b'], ligacoes)).toBe(false);
  });
});
