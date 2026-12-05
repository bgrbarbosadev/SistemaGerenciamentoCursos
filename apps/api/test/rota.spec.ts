import { describe, expect, it } from 'vitest';
import { rotaOriginal } from '../src/rota';

describe('rota na Vercel', () => {
  it('reconstrói o caminho, com ou sem o endereço original', () => {
    expect(rotaOriginal('/api/index?__rota=auth/eu')).toBe('/api/auth/eu');
    expect(rotaOriginal('/api/auth/eu?__rota=auth/eu')).toBe('/api/auth/eu');
    expect(rotaOriginal('/api/index?__rota=painel&de=2026-01-01')).toBe('/api/painel?de=2026-01-01');
    expect(rotaOriginal('/api/painel?de=2026-01-01')).toBe('/api/painel?de=2026-01-01');
  });
});
