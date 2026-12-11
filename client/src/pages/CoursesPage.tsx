import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../auth/SessionContext';
import {
  ApiError,
  createCourse,
  explainApiError,
  getCourses,
  type Course,
  type CoursePage,
} from '../lib/api';

const levels: Course['level'][] = ['principiante', 'intermedio', 'avanzado'];

export function CoursesPage() {
  const { session } = useSession();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<CoursePage | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<Course['level']>('principiante');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadCourses(targetPage = page) {
    setLoading(true);
    setError('');
    try {
      setData(await getCourses(targetPage));
    } catch (reason) {
      setError(explainApiError(reason));
      if (reason instanceof ApiError && reason.status === 401) setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCourses(page);
  }, [page]);

  async function submitCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setSaving(true);
    setFormError('');
    try {
      await createCourse({ title: title.trim(), level }, session.accessToken);
      setTitle('');
      setFormOpen(false);
      await loadCourses(1);
      setPage(1);
    } catch (reason) {
      setFormError(explainApiError(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="catalog-view">
      <section className="catalog-heading">
        <div>
          <span className="eyebrow">
            RUTA DE APRENDIZAJE <i />
          </span>
          <h1>
            Encuentra tu
            <br />
            <em>siguiente curso.</em>
          </h1>
          <p>Conocimiento práctico, una idea a la vez.</p>
        </div>
        <div className="heading-stamp">
          <span>CH</span>
          <small>
            FORMACIÓN
            <br />
            CONTINUA
          </small>
          <ArrowDownRight size={21} />
        </div>
      </section>

      <div className="catalog-toolbar">
        <div className="section-label">
          <span className="section-number">01</span>
          <span>CATÁLOGO DE CURSOS</span>
          <span className="result-count">
            {data ? `${data.meta.total} cursos` : ' '}
          </span>
        </div>
        {session?.user.role === 'teacher' && (
          <button
            className="button button-accent"
            type="button"
            onClick={() => setFormOpen((open) => !open)}
          >
            {formOpen ? <X size={16} /> : <Plus size={16} />}
            {formOpen ? 'Cerrar' : 'Nuevo curso'}
          </button>
        )}
      </div>

      {formOpen && (
        <form className="course-form" onSubmit={submitCourse}>
          <div className="form-title">
            <span className="eyebrow">GESTIÓN DOCENTE</span>
            <h2>Publicar un curso</h2>
          </div>
          <label className="form-field">
            Título
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              placeholder="Ej. Diseño de APIs REST"
            />
          </label>
          <label className="form-field">
            Nivel
            <select
              value={level}
              onChange={(event) =>
                setLevel(event.target.value as Course['level'])
              }
            >
              {levels.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          {formError && (
            <div className="notice error-notice" role="alert">
              {formError}
            </div>
          )}
          <button
            className="button button-dark"
            type="submit"
            disabled={saving}
          >
            {saving ? 'Publicando…' : 'Publicar'} <ArrowUpRight size={16} />
          </button>
        </form>
      )}

      {error && (
        <div className="notice error-notice catalog-error" role="alert">
          <div>
            <strong>No se pudo cargar el catálogo</strong>
            <span>{error}</span>
          </div>
          <button
            className="text-button"
            type="button"
            onClick={() => void loadCourses()}
          >
            Reintentar
          </button>
        </div>
      )}
      {loading && (
        <div className="loading-state">
          <span className="loading-mark">
            <BookOpen size={20} />
          </span>
          <span>Cargando cursos…</span>
        </div>
      )}
      {!loading && !error && data?.items.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">
            <BookOpen size={22} />
          </span>
          <h2>Aún no hay cursos</h2>
          <p>Vuelve pronto para descubrir nuevas rutas.</p>
        </div>
      )}
      {!loading && !error && data && data.items.length > 0 && (
        <>
          <div className="course-grid">
            {data.items.map((course, index) => (
              <article
                className={`course-card course-card-${index % 4}`}
                key={course.id}
              >
                <div className="card-meta">
                  <span className="course-number">
                    {String(course.id).padStart(2, '0')}
                  </span>
                  <span className={`level-tag level-${course.level}`}>
                    {course.level}
                  </span>
                </div>
                <div className="card-symbol">
                  <BookOpen size={23} strokeWidth={1.6} />
                </div>
                <h2>{course.title}</h2>
                <Link className="card-link" to={`/courses/${course.id}`}>
                  Ver curso <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
          {data.meta.totalPages > 1 && (
            <div className="pagination">
              <span>
                PÁGINA <b>{data.meta.page}</b> DE {data.meta.totalPages}
              </span>
              <div>
                <button
                  type="button"
                  aria-label="Página anterior"
                  title="Página anterior"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Página siguiente"
                  title="Página siguiente"
                  disabled={page >= data.meta.totalPages}
                  onClick={() => setPage((value) => value + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <section className="catalog-tail">
        <span>APRENDE A TU RITMO</span>
        <span>
          UN CURSO PUEDE CAMBIAR UNA IDEA <ArrowUpRight size={14} />
        </span>
      </section>
    </div>
  );
}
