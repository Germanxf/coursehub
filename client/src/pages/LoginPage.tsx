import { ArrowLeft, ArrowRight, KeyRound, UserRound } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../auth/SessionContext';
import { explainApiError } from '../lib/api';

export function LoginPage() {
  const { session, signIn } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) navigate('/courses', { replace: true });
  }, [session, navigate]);

  if (session) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email, password);
      navigate('/courses', { replace: true });
    } catch (reason) {
      setError(explainApiError(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="login-view">
      <div className="login-aside">
        <div className="aside-orbit orbit-one" />
        <div className="aside-orbit orbit-two" />
        <span className="eyebrow light-eyebrow">
          AULA DIGITAL <i />
        </span>
        <p className="aside-quote">
          El siguiente
          <br />
          paso empieza
          <br />
          <em>aquí.</em>
        </p>
        <span className="aside-caption">CURSOS PARA LO QUE VIENE</span>
        <span className="aside-index">
          01 <span>/</span> 04
        </span>
      </div>
      <div className="login-panel">
        <Link className="back-link" to="/courses">
          <ArrowLeft size={15} /> Volver al catálogo
        </Link>
        <div className="login-form-wrap">
          <span className="eyebrow">TU ESPACIO COURSEHUB</span>
          <h1>
            Qué bueno
            <br />
            verte <em>de nuevo.</em>
          </h1>
          <p className="form-intro">Inicia sesión para continuar.</p>
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="field-label" htmlFor="email">
              Correo electrónico
            </label>
            <div className="input-wrap">
              <UserRound size={17} />
              <input
                id="email"
                autoComplete="username"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nombre@correo.com"
                required
              />
            </div>
            <label className="field-label" htmlFor="password">
              Contraseña
            </label>
            <div className="input-wrap">
              <KeyRound size={17} />
              <input
                id="password"
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tu contraseña"
                required
              />
            </div>
            {error && (
              <div className="notice error-notice" role="alert">
                {error}
              </div>
            )}
            <button
              className="button button-dark submit-button"
              type="submit"
              disabled={busy}
            >
              {busy ? 'Conectando…' : 'Entrar'} <ArrowRight size={17} />
            </button>
          </form>
          <p className="login-footnote">
            La sesión se conserva en este navegador. Las acciones de gestión
            requieren el rol docente.
          </p>
        </div>
      </div>
    </section>
  );
}
