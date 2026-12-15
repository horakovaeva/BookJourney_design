import { useState } from 'react';
import type { FormEvent } from 'react';
import type { StoredAccount, User } from '../../types';
import { useApp } from '../../context/AppContext';
import type { AuthMode } from '../../context/AppContext';
import { keys, load, save } from '../../lib/storage';
import { isStoredAccount } from '../../lib/guards';
import { createSalt, hashPassword, verifyPassword } from '../../lib/password';
import { hasErrors, validateLogin, validateRegistration, validateReset } from '../../lib/validation';
import Field from '../Field';
import Icon from '../Icon';

// Ukázkový účet, dokud nebude skutečné přihlášení
const DEMO_USER: User = { name: 'ctenar', email: 'ctenar@example.cz', coins: 125 };
const DEMO_PASSWORD = 'Knihy123!';
const START_COINS = 125;

type FieldErrors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>;

const read = (data: FormData, key: string) => String(data.get(key) ?? '');

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const { signIn, openModal } = useApp();
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const isRegister = mode === 'register';
  const isReset = mode === 'reset';
  const switchTo = (next: AuthMode) => openModal({ kind: 'auth', mode: next });

  const register = async (data: FormData) => {
    const input = { name: read(data, 'name'), email: read(data, 'email'), password: read(data, 'password'), confirm: read(data, 'confirm') };
    const found = validateRegistration(input);
    if (hasErrors(found)) return setErrors(found);

    const name = input.name.trim();
    if (name === DEMO_USER.name) return setErrors({ name: 'Toto jméno patří ukázkovému účtu, zvol jiné.' });

    const salt = createSalt();
    const account: StoredAccount = {
      name,
      email: input.email.trim(),
      coins: START_COINS,
      salt,
      passwordHash: await hashPassword(input.password, salt),
    };
    save(keys.account, account);
    signIn(account);
  };

  const login = async (data: FormData) => {
    const input = { name: read(data, 'name'), password: read(data, 'password') };
    const found = validateLogin(input);
    if (hasErrors(found)) return setErrors(found);

    const name = input.name.trim();
    if (name === DEMO_USER.name) {
      return input.password === DEMO_PASSWORD ? signIn(DEMO_USER) : setFormError('Nesprávné jméno nebo heslo.');
    }

    const account = load<StoredAccount | null>(keys.account, null, isStoredAccount);
    if (account && account.name === name && await verifyPassword(input.password, account.salt, account.passwordHash)) {
      return signIn(account);
    }
    // stejná hláška pro špatné jméno i heslo, ať se nedá zjistit, které účty existují
    setFormError('Nesprávné jméno nebo heslo.');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setFormError('');
    const data = new FormData(event.currentTarget);

    if (isReset) {
      const found = validateReset({ email: read(data, 'email') });
      return hasErrors(found) ? setErrors(found) : setResetDone(true);
    }

    setBusy(true);
    try {
      await (isRegister ? register(data) : login(data));
    } finally {
      setBusy(false);
    }
  };

  const passwordType = showPassword ? 'text' : 'password';

  return (
    <form className="vstack gap-3" onSubmit={submit} noValidate>
      {resetDone ? (
        <p role="status" className="form-status">
          Ukázka obnovení je dokončená. Žádný e-mail nebyl odeslán. Pro přihlášení použij ukázkový účet
          nebo účet, který sis v této ukázce zaregistroval/a.
        </p>
      ) : (
        <>
          {!isReset && (
            <Field id="auth-name" name="name" label="Uživatelské jméno" autoComplete="username"
              maxLength={30} error={errors.name} />
          )}
          {(isRegister || isReset) && (
            <Field id="auth-email" name="email" type="email" label="E-mail" autoComplete="email"
              maxLength={254} error={errors.email} />
          )}
          {!isReset && (
            <Field
              id="auth-password"
              name="password"
              type={passwordType}
              label="Heslo"
              maxLength={64}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              error={errors.password}
              addon={
                <button
                  type="button"
                  aria-label={showPassword ? 'Skrýt heslo' : 'Zobrazit heslo'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} />
                </button>
              }
            />
          )}
          {isRegister && (
            <Field id="auth-confirm" name="confirm" type={passwordType} label="Potvrzení hesla"
              maxLength={64} autoComplete="new-password" error={errors.confirm} />
          )}
          {formError && <p role="alert" className="form-error">{formError}</p>}
          <button type="submit" className="btn btn-sun w-100" disabled={busy}>
            {isReset ? 'Obnovit heslo' : isRegister ? 'Vytvořit účet' : 'Přihlásit se'}
          </button>
        </>
      )}

      <div className="d-flex flex-column align-items-start">
        {mode === 'login' ? (
          <>
            <button type="button" className="text-link" onClick={() => switchTo('register')}>Ještě nemáš účet? Zaregistruj se.</button>
            <button type="button" className="text-link" onClick={() => switchTo('reset')}>Zapomenuté heslo?</button>
          </>
        ) : (
          <button type="button" className="text-link" onClick={() => switchTo('login')}>Zpět na přihlášení</button>
        )}
      </div>
    </form>
  );
}
