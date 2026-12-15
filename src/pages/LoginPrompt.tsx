import { useApp } from '../context/AppContext';

export default function LoginPrompt() {
  const { openModal } = useApp();

  return (
    <section className="container account account--prompt">
      <div className="panel panel--mint">
        <h1 className="panel-title">Tvůj čtenářský prostor</h1>
        <p className="copy">Přihlas se do ukázkové relace a zobraz si profil nebo své žádosti o knihy.</p>
        <button type="button" className="btn btn-sun text-body mt-4" onClick={() => openModal({ kind: 'auth', mode: 'login' })}>
          Přihlásit se
        </button>
      </div>
    </section>
  );
}
