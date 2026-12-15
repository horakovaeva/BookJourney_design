// Heslo se do localStorage neukládá v čitelné podobě, ale jako SHA-256 otisk
// s náhodnou solí. Na skutečné přihlášení patří server, tohle je jen ukázka,
// že s heslem nezacházíme jako s obyčejným textem.

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');

export function createSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
}

export async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  return toHex(await crypto.subtle.digest('SHA-256', data));
}

export async function verifyPassword(password: string, salt: string, hash: string) {
  return (await hashPassword(password, salt)) === hash;
}
