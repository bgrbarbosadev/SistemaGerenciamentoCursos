import { describe, expect, it } from 'vitest';
import { validarEnv } from '../src/config/env';
import { atingiuFrequencia, percentual } from '../src/modules/presenca/regras';
import { conferirSenha, gerarHashSenha } from '../src/security/senha';

describe('senha', () => {
  it('confere a senha correta e recusa a errada', async () => {
    const hash = await gerarHashSenha('uma-senha-boa');
    expect(hash).not.toContain('uma-senha-boa');
    expect(await conferirSenha('uma-senha-boa', hash)).toBe(true);
    expect(await conferirSenha('outra-senha', hash)).toBe(false);
  });
});

describe('configuração', () => {
  const base = { DATABASE_URL: 'file:./x.db', JWT_SECRET: 'a'.repeat(32), APP_URL: 'http://localhost' };

  it('exige SMTP fora do desenvolvimento', () => {
    expect(() => validarEnv(base)).toThrow('SMTP_URL');
    expect(() => validarEnv({ ...base, NODE_ENV: 'development' })).not.toThrow();
  });
});

describe('frequência', () => {
  it('exige o mínimo, sem arredondar para cima', () => {
    expect(atingiuFrequencia(9, 12, 75)).toBe(true);
    expect(atingiuFrequencia(8, 12, 75)).toBe(false);
    expect(atingiuFrequencia(0, 0, 0)).toBe(false);
    expect(percentual(2, 3)).toBe(66);
  });
});
