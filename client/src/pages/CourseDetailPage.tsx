import { ArrowLeft, ArrowUpRight, BookOpen, CircleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { explainApiError, getCourse, type Course } from '../lib/api';

export function CourseDetailPage() {
  const { id = '' } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getCourse(id)
      .then((result) => {
        if (active) setCourse(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(explainApiError(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading)
    return (
      <div className="loading-state">
        <span className="loading-mark">
          <BookOpen size={20} />
        </span>
        <span>Abriendo curso…</span>
      </div>
    );
  if (error)
    return (
      <section className="detail-error">
        <span className="empty-icon">
          <CircleAlert size={22} />
        </span>
        <span className="eyebrow">CURSO NO DISPONIBLE</span>
        <h1>
          No pudimos abrir
          <br />
          <em>esta ruta.</em>
        </h1>
        <p role="alert">{error}</p>
        <Link className="button button-dark" to="/courses">
          <ArrowLeft size={16} /> Volver al catálogo
        </Link>
      </section>
    );
  if (!course) return null;

  return (
    <article className="detail-view">
      <Link className="back-link" to="/courses">
        <ArrowLeft size={15} /> Volver al catálogo
      </Link>
      <div className="detail-content">
        <div className="detail-visual">
          <span className="detail-visual-index">
            CURSO / {String(course.id).padStart(2, '0')}
          </span>
          <BookOpen size={68} strokeWidth={1.1} />
          <span className="detail-visual-end">
            COURSEHUB <ArrowUpRight size={16} />
          </span>
        </div>
        <div className="detail-copy">
          <span className={`level-tag level-${course.level}`}>
            {course.level}
          </span>
          <span className="eyebrow">RUTA DE APRENDIZAJE</span>
          <h1>{course.title}</h1>
          <p>
            Una ruta práctica para sumar herramientas, explorar conceptos y
            llevar nuevas ideas a tus proyectos.
          </p>
          <div className="detail-facts">
            <span>
              <b>ID</b>
              {String(course.id).padStart(4, '0')}
            </span>
            <span>
              <b>NIVEL</b>
              {course.level}
            </span>
            <span>
              <b>FORMATO</b>Autoguiado
            </span>
          </div>
          <Link className="button button-accent" to="/courses">
            Explorar más cursos <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
