import { describe, expect, it } from 'vitest';
import { restaurarPedido, rotaOriginal } from '../src/rota';

describe('rota na Vercel', () => {
  it('reconstrói o caminho, com ou sem o endereço original', () => {
    expect(rotaOriginal('/api/index?__rota=auth/eu')).toBe('/api/auth/eu');
    expect(rotaOriginal('/api/auth/eu?__rota=auth/eu')).toBe('/api/auth/eu');
    expect(rotaOriginal('/api/index?__rota=painel&de=2026-01-01')).toBe('/api/painel?de=2026-01-01');
    expect(rotaOriginal('/api/painel?de=2026-01-01')).toBe('/api/painel?de=2026-01-01');
  });

  it('descarta os parâmetros que a Vercel já tinha lido', () => {
    const pedido = { url: '/api/index?__rota=painel', query: { __rota: 'painel' } };
    restaurarPedido(pedido);
    expect(pedido).toEqual({ url: '/api/painel' });
  });
});
