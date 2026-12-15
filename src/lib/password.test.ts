import { describe, expect, it } from 'vitest';
import { createSalt, hashPassword, verifyPassword } from './password';

describe('ukládání hesla', () => {
  it('neukládá heslo v čitelné podobě a ověří správné heslo', async () => {
    const salt = createSalt();
    const hash = await hashPassword('knihy2024', salt);
    expect(hash).not.toContain('knihy2024');
    expect(hash).toHaveLength(64);
    expect(await verifyPassword('knihy2024', salt, hash)).toBe(true);
    expect(await verifyPassword('spatne123', salt, hash)).toBe(false);
  });

  it('stejné heslo s jinou solí dá jiný otisk', async () => {
    expect(await hashPassword('knihy2024', createSalt())).not.toBe(await hashPassword('knihy2024', createSalt()));
  });
});
