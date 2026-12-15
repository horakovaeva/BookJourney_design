import type { InputHTMLAttributes, ReactNode } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  addon?: ReactNode; // např. tlačítko pro zobrazení hesla
};

// Popisek + vstup + chybová hláška, propojené přes aria atributy
export default function Field({ id, label, error, addon, className = '', ...input }: Props) {
  const errorId = `${id}-error`;
  const control = (
    <input
      id={id}
      className={`form-control${error ? ' is-invalid' : ''} ${className}`.trim()}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      {...input}
    />
  );

  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      {addon ? <div className="password-field">{control}{addon}</div> : control}
      {error && <p id={errorId} className="field-error">{error}</p>}
    </div>
  );
}
