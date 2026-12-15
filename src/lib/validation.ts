// Validace formulářů. Každá funkce vrací objekt s chybami podle názvu pole,
// prázdný objekt znamená, že je vše v pořádku.

import type { BookStatus } from '../types';

export type Errors<T> = Partial<Record<keyof T, string>>;

export const LIMITS = {
  nameMin: 3,
  nameMax: 30,
  passwordMin: 8,
  passwordMax: 64,
  emailMax: 254,
  titleMin: 2,
  titleMax: 120,
  authorMin: 2,
  authorMax: 80,
};

const NAME_PATTERN = /^[\p{L}0-9._-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STATUSES: BookStatus[] = ['K výměně', 'K darování'];

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;

export function checkName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Vyplň uživatelské jméno.';
  if (name.length < LIMITS.nameMin) return `Uživatelské jméno musí mít alespoň ${LIMITS.nameMin} znaky.`;
  if (name.length > LIMITS.nameMax) return `Uživatelské jméno může mít nejvýše ${LIMITS.nameMax} znaků.`;
  if (!NAME_PATTERN.test(name)) return 'Použij jen písmena, číslice, tečku, pomlčku nebo podtržítko.';
}

export function checkEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return 'Vyplň e-mail.';
  if (email.length > LIMITS.emailMax || !EMAIL_PATTERN.test(email)) return 'Zadej e-mail ve tvaru jmeno@domena.cz.';
}

export function checkNewPassword(value: string): string | undefined {
  if (value.length < LIMITS.passwordMin) return `Heslo musí mít alespoň ${LIMITS.passwordMin} znaků.`;
  if (value.length > LIMITS.passwordMax) return `Heslo může mít nejvýše ${LIMITS.passwordMax} znaků.`;
  if (!/\p{L}/u.test(value) || !/\d/.test(value)) return 'Heslo musí obsahovat písmeno i číslici.';
}

export interface LoginInput { name: string; password: string }
export interface RegisterInput { name: string; email: string; password: string; confirm: string }
export interface ResetInput { email: string }
export interface OfferInput { title: string; author: string; status: string }

export function validateLogin(input: LoginInput): Errors<LoginInput> {
  const errors: Errors<LoginInput> = {};
  const name = checkName(input.name);
  if (name) errors.name = name;
  if (!input.password) errors.password = 'Vyplň heslo.';
  return errors;
}

export function validateRegistration(input: RegisterInput): Errors<RegisterInput> {
  const errors: Errors<RegisterInput> = {};
  const name = checkName(input.name);
  const email = checkEmail(input.email);
  const password = checkNewPassword(input.password);
  if (name) errors.name = name;
  if (email) errors.email = email;
  if (password) errors.password = password;
  if (!password && input.confirm !== input.password) errors.confirm = 'Zadaná hesla se neshodují.';
  return errors;
}

export function validateReset(input: ResetInput): Errors<ResetInput> {
  const email = checkEmail(input.email);
  return email ? { email } : {};
}

function checkText(value: string, label: string, min: number, max: number) {
  const text = value.trim();
  if (!text) return `Vyplň ${label}.`;
  if (text.length < min) return `${label[0].toUpperCase()}${label.slice(1)} musí mít alespoň ${min} znaky.`;
  if (text.length > max) return `${label[0].toUpperCase()}${label.slice(1)} může mít nejvýše ${max} znaků.`;
}

export function validateOffer(input: OfferInput): Errors<OfferInput> {
  const errors: Errors<OfferInput> = {};
  const title = checkText(input.title, 'název knihy', LIMITS.titleMin, LIMITS.titleMax);
  const author = checkText(input.author, 'autora', LIMITS.authorMin, LIMITS.authorMax);
  if (title) errors.title = title;
  if (author) errors.author = author;
  if (!STATUSES.includes(input.status as BookStatus)) errors.status = 'Vyber, jestli knihu nabízíš k výměně, nebo darování.';
  return errors;
}
