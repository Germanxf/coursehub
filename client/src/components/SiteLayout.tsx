import { ArrowUpRight, BookOpen, LogOut, UserRound } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useSession } from '../auth/SessionContext';
import { apiDocsUrl } from '../lib/api';

export function SiteLayout() {
  const { session, signOut } = useSession();

  return (
    <div className="site-shell">
      <header className="topbar">
        <Link className="brand" to="/courses" aria-label="CourseHub, catálogo">
          <span className="brand-mark">
            <BookOpen size={19} strokeWidth={2.2} />
          </span>
          <span>
            course<span>hub</span>
          </span>
        </Link>
        <nav className="primary-nav" aria-label="Navegación principal">
          <NavLink to="/courses">Catálogo</NavLink>
          <a href={apiDocsUrl} target="_blank" rel="noreferrer">
            API <ArrowUpRight size={14} />
          </a>
        </nav>
        <div className="account-area">
          {session ? (
            <>
              <span className="identity">
                <UserRound size={15} /> <span>{session.user.email}</span>
                <b>{session.user.role}</b>
              </span>
              <button
                className="icon-button"
                type="button"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                onClick={signOut}
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Link className="login-link" to="/login">
              Iniciar sesión <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
      <footer className="footer">
        <span>
          CourseHub <span className="footer-dot">/</span> Aprender en movimiento
        </span>
        <span>
          API REST <b>v1</b>
        </span>
      </footer>
    </div>
  );
}
