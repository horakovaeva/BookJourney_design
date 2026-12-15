import { describe, expect, it } from 'vitest';
import { checkEmail, checkName, checkNewPassword, hasErrors, validateLogin, validateOffer, validateRegistration } from './validation';

describe('uživatelské jméno', () => {
  it('přijme běžné jméno i s diakritikou', () => {
    expect(checkName('čtenářka_eva')).toBeUndefined();
  });

  it('odmítne krátké, dlouhé a jméno se zakázanými znaky', () => {
    expect(checkName('ab')).toMatch(/alespoň 3/);
    expect(checkName('a'.repeat(31))).toMatch(/nejvýše 30/);
    expect(checkName('<script>')).toMatch(/jen písmena/);
  });

  it('mezery na okrajích nevadí', () => {
    expect(checkName('  eva  ')).toBeUndefined();
  });
});

describe('e-mail a heslo', () => {
  it('kontroluje tvar e-mailu', () => {
    expect(checkEmail('eva@example.cz')).toBeUndefined();
    expect(checkEmail('eva@example')).toBeDefined();
    expect(checkEmail('')).toMatch(/Vyplň/);
  });

  it('nové heslo musí mít délku, písmeno a číslici', () => {
    expect(checkNewPassword('kratke1')).toMatch(/alespoň 8/);
    expect(checkNewPassword('jenpismena')).toMatch(/písmeno i číslici/);
    expect(checkNewPassword('knihy2024')).toBeUndefined();
  });
});

describe('formuláře', () => {
  it('registrace hlídá shodu hesel', () => {
    const errors = validateRegistration({ name: 'eva', email: 'eva@example.cz', password: 'knihy2024', confirm: 'knihy2025' });
    expect(errors).toEqual({ confirm: 'Zadaná hesla se neshodují.' });
  });

  it('platná registrace nemá chyby', () => {
    const errors = validateRegistration({ name: 'eva', email: 'eva@example.cz', password: 'knihy2024', confirm: 'knihy2024' });
    expect(hasErrors(errors)).toBe(false);
  });

  it('přihlášení vyžaduje heslo', () => {
    expect(validateLogin({ name: 'eva', password: '' })).toHaveProperty('password');
  });

  it('nabídka knihy kontroluje název, autora a typ', () => {
    const errors = validateOffer({ title: ' ', author: 'X', status: 'K prodeji' });
    expect(Object.keys(errors).sort()).toEqual(['author', 'status', 'title']);
  });
});
