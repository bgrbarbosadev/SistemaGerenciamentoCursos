import { Prisma } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { ehEnvioDe, pastaDeEnvios } from '../src/commons/armazenamento/envios.service';
import { desempacotar, empacotar } from '../src/modules/backup/formato';
import { CHAVE_NO_BACKUP } from '../src/modules/backup/regras';
import { TABELAS, Tabelas } from '../src/modules/backup/tabelas';

describe('backup', () => {
  it('inclui todas as tabelas do banco', () => {
    expect([...TABELAS].sort()).toEqual(Prisma.dmmf.datamodel.models.map((m) => m.name).sort());
  });

  it('grava e abre o arquivo com a senha certa', async () => {
    const tabelas = { Pessoa: [{ id: '1', nomeCompleto: 'JOÃO' }] } as unknown as Tabelas;
    const arquivos = [{ chave: 'assinaturas/pastor.png', dados: Buffer.from('imagem') }, { chave: 'outro', dados: Buffer.from('apostila') }];
    const cifrado = await empacotar({ tabelas, arquivos }, 'senha-bem-comprida');
    expect(cifrado.includes('JOÃO')).toBe(false);
    expect(await desempacotar(cifrado, 'senha-bem-comprida')).toEqual({ tabelas, arquivos });
    await expect(desempacotar(cifrado, 'senha-errada-demais')).rejects.toThrow('Senha incorreta');
    await expect(desempacotar(Buffer.from('GCBK1 backup antigo'), 'senha-bem-comprida')).rejects.toThrow('versão anterior');
  });

  it('só grava anexos e assinaturas', () => {
    expect(CHAVE_NO_BACKUP.test('0b6f1c2e-1111-4222-8333-444455556666')).toBe(true);
    expect(CHAVE_NO_BACKUP.test('backups/backup-20260101-000000.bin')).toBe(false);
    expect(CHAVE_NO_BACKUP.test('assinaturas/../../x.png')).toBe(false);
  });
});

describe('envio direto', () => {
  it('cada pessoa só usa a própria pasta', () => {
    const chave = `${pastaDeEnvios('ana')}0b6f1c2e-1111-4222-8333-444455556666`;
    expect(ehEnvioDe(chave, 'ana')).toBe(true);
    expect(ehEnvioDe(chave, 'bia')).toBe(false);
    expect(ehEnvioDe(`${pastaDeEnvios('ana')}../bia/x`, 'ana')).toBe(false);
  });
});
